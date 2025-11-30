import React from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';

const COLORS = {
  success: '#15803d',  // Green for present
  error: '#dc2626',    // Red for absent
  primary: '#1e293b',  // Dark text
  border: '#e2e8f0',   // Light border
  background: '#f8fafc' // Light background
};
function formatDate(dateStr: string) {
  try {
    const date = new Date(dateStr);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  } catch (e) {
    return dateStr;
  }
}
export default function AttendanceTable({ students = [], attendance = [], scanned = [] }) {
  // Create date-based attendance map
  const map: { [key: string]: string } = {};
  attendance.forEach((a: any) => {
    const key = `${a.enrolmentNumber}_${a.date}`;
    map[key] = a.status;
  });

  const dates = [...new Set(attendance.map((a: any) => a.date))]
    .sort((a, b) => new Date(a).getTime() - new Date(b).getTime());


  return (
      <ScrollView horizontal>
      <View>
        <View style={styles.headerRow}>
          <Text style={[styles.cell, styles.headerCell]}>Enrolment</Text>
          <Text style={[styles.cell, styles.headerCell]}>Name</Text>
          {dates.map(d => (
            <Text key={d} style={[styles.cell, styles.headerCell, styles.dateCell]}>
              {formatDate(d)}
            </Text>
          ))}
          <Text style={[styles.cell, styles.headerCell]}>Now</Text>
        </View>


        {students.map((s: any) => {
          const enrol = s?.enrolmentNumber ?? s?.enrolment ?? 'N/A';
          const name = s?.name ?? s?.studentName ?? '—';
          const isOnline = scanned?.includes?.(enrol);

          return (
            <View key={enrol} style={[
              styles.row,
              isOnline && styles.activeRow
            ]}>
              <Text style={styles.cell}>{enrol}</Text>
              <Text style={styles.cell}>{name}</Text>
              
              {dates.map(d => {
                const status = map[`${enrol}_${d}`];
                const isPresent = status === 'P';
                return (
                  <Text key={d} style={[
                    styles.cell, 
                    styles.statusCell,
                    isPresent && styles.presentText
                  ]}>
                    {isPresent ? 'P' : '—'}
                  </Text>
                );
              })}

              <Text style={[
                styles.cell, 
                styles.statusCell,
                isOnline ? styles.presentText : styles.absentText
              ]}>
                {isOnline ? 'P' : '—'}
              </Text>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border
  },
  row: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border
  },
  activeRow: {
    backgroundColor: `${COLORS.success}10`
  },
  cell: {
    padding: 12,
    width: 100,
    fontSize: 14,
    color: COLORS.primary
  },
  headerCell: {
    fontWeight: '600',
    color: COLORS.primary
  },
  statusCell: {
    textAlign: 'center',
    fontWeight: '600'
  },
  presentText: {
    color: COLORS.success
  },
  absentText: {
    color: COLORS.error
  },
    dateCell: {
    minWidth: 80,
    textAlign: 'center'
  }
});

// import React, { useMemo } from 'react';
// import { View, Text, StyleSheet, ScrollView } from 'react-native';

// function extractDate(d: string | undefined) {
//   return (d || '').slice(0, 10); // yyyy-mm-dd
// }

// export default function AttendanceTable({ students = [], attendance = [], scanned = [] }: any) {
//   // debug: uncomment if values not showing
//   // console.log('students', students, 'attendance', attendance, 'scanned', scanned);

//   const dates = useMemo(() => {
//     const set = new Set<string>();
//     (attendance || []).forEach((a: any) => {
//       const dt = extractDate(a?.date);
//       if (dt) set.add(dt);
//     });
//     return Array.from(set).sort();
//   }, [attendance]);

//   const map = useMemo(() => {
//     const m: Record<string, string> = {};
//     (attendance || []).forEach((a: any) => {
//       const key = `${a?.enrolmentNumber || a?.enrolment || ''}_${extractDate(a?.date)}`;
//       if (key) m[key] = a?.status || '';
//     });
//     return m;
//   }, [attendance]);

//   return (
//     <View style={styles.wrap}>
//       <ScrollView horizontal showsHorizontalScrollIndicator>
//         <View>
//           <View style={styles.headerRow}>
//             <Text style={[styles.cell, styles.enrolCol]}>Enrolment</Text>
//             <Text style={[styles.cell, styles.nameCol]}>Name</Text>
//             {dates.map(d => (
//               <Text key={d} style={[styles.cell, styles.dateCol]}>
//                 {d}
//               </Text>
//             ))}
//             <Text style={[styles.cell, styles.nowCol]}>Now</Text>
//           </View>

//           {(students || []).map((s: any) => {
//             const enrol = s?.enrolmentNumber ?? s?.enrolment ?? 'N/A';
//             const name = s?.name ?? s?.studentName ?? '—';
//             const isScanned = scanned?.includes?.(enrol);

//             return (
//               <View key={enrol} style={styles.row}>
//                 <Text style={[styles.cell, styles.enrolCol]} numberOfLines={1} ellipsizeMode="tail">
//                   {enrol}
//                 </Text>
//                 <Text style={[styles.cell, styles.nameCol]} numberOfLines={1} ellipsizeMode="tail">
//                   {name}
//                 </Text>

//                 {dates.map(d => {
//                   const status = map[`${enrol}_${d}`] || '';
//                   return (
//                     <Text key={d} style={[styles.cell, styles.dateCol]} numberOfLines={1}>
//                       {status}
//                     </Text>
//                   );
//                 })}

//                 <Text
//                   style={[
//                     styles.cell,
//                     styles.nowCol,
//                     { color: isScanned ? 'green' : '#c00', fontWeight: '700' },
//                   ]}>
//                   {isScanned ? '●' : '○'}
//                 </Text>
//               </View>
//             );
//           })}
//         </View>
//       </ScrollView>
//     </View>
//   );
// }

// const styles = StyleSheet.create({
//   wrap: { flex: 1 },
//   headerRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 8,
//     borderBottomWidth: 1,
//     borderColor: '#ddd',
//     backgroundColor: '#fafafa',
//   },
//   row: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     paddingVertical: 10,
//     borderBottomWidth: 0.5,
//     borderColor: '#eee',
//   },
//   cell: {
//     paddingHorizontal: 8,
//     paddingVertical: 4,
//     textAlign: 'left',
//   },
//   enrolCol: { width: 110 }, // fixed but moderate
//   nameCol: { minWidth: 140 }, // allow name to take space but not overflow
//   dateCol: { width: 100, textAlign: 'center' }, // columns that might overflow horizontally
//   nowCol: { width: 60, textAlign: 'center' },
// });