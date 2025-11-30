package com.wifiawaredemo.wifi

import android.content.Context
import android.net.wifi.aware.*
import android.os.Handler
import android.os.Looper
import android.util.Log
import com.facebook.react.bridge.*
import com.facebook.react.modules.core.DeviceEventManagerModule

class WifiAwareModule(private val reactContext: ReactApplicationContext)
  : ReactContextBaseJavaModule(reactContext) {

    private val tag = "RN_WifiAware"
    private var session: WifiAwareSession? = null

    override fun getName() = "WifiAwareModule"

    @ReactMethod
    fun publish(appId: String, enrol: String, promise: Promise) {
        val mgr = reactContext.getSystemService(Context.WIFI_AWARE_SERVICE) as WifiAwareManager
        if (!mgr.isAvailable) {
            promise.reject("UNAVAILABLE", "Wi-Fi Aware not supported")
            return
        }
        mgr.attach(object : AttachCallback() {
            override fun onAttached(sess: WifiAwareSession) {
                session = sess
                val json = """{"appId":"$appId","enrol":"$enrol"}"""
                val pubCfg = PublishConfig.Builder()
                    .setServiceName("attendance-service")
                    .setServiceSpecificInfo(json.toByteArray())
                    .build()
                sess.publish(pubCfg, object : DiscoverySessionCallback() {
                    override fun onPublishStarted(p: PublishDiscoverySession) {
                        Log.d(tag, "Broadcasting $json")
                        promise.resolve("Started")
                    }
                }, Handler(Looper.getMainLooper()))
            }
            override fun onAttachFailed() { promise.reject("FAILED","Attach failed") }
        }, Handler(Looper.getMainLooper()))
    }

    @ReactMethod
    fun subscribe(promise: Promise) {
        val mgr = reactContext.getSystemService(Context.WIFI_AWARE_SERVICE) as WifiAwareManager
        mgr.attach(object : AttachCallback() {
            override fun onAttached(sess: WifiAwareSession) {
                val subCfg = SubscribeConfig.Builder()
                    .setServiceName("attendance-service")
                    .build()
                sess.subscribe(subCfg, object : DiscoverySessionCallback() {
                    override fun onServiceDiscovered(
                        peer: PeerHandle,
                        info: ByteArray?,
                        filter: List<ByteArray>?
                    ) {
                        val msg = info?.toString(Charsets.UTF_8)
                        Log.d(tag, "Found publisher → $msg")
                        val map = Arguments.createMap()
                        map.putString("payload", msg)
                        reactContext
                          .getJSModule(DeviceEventManagerModule.RCTDeviceEventEmitter::class.java)
                          .emit("WifiAwareFound", map)
                    }
                }, Handler(Looper.getMainLooper()))
                promise.resolve("Subscribed")
            }
            override fun onAttachFailed() { promise.reject("FAILED","Attach failed") }
        }, Handler(Looper.getMainLooper()))
    }

    override fun onCatalystInstanceDestroy() {
        session?.close()
        super.onCatalystInstanceDestroy()
    }
}
