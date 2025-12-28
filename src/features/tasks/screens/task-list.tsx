import { useState, useCallback, useEffect } from "react"
import { Modal, Surface,TextInput } from "react-native-paper";
import { StyleSheet, Text, View, ImageBackground, Button, Alert } from 'react-native';
import { KeyboardAwareScrollView } from 'react-native-keyboard-aware-scroll-view';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useTheme } from "@hooks/useTheme";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import { ScrollableDataTable } from "@components/scrollable-data-table";
import { ImageBG } from "@components/image-bg";
import { ScreenPrimative } from "@components/screen-primative";
import TaskModal from "../components/detail-modal";
import * as Task from '@features/tasks/services/task-repository'
import { useSQLiteContext } from "expo-sqlite";
import { TaskParamList } from "@navigation";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { ScrollView } from "react-native-gesture-handler";
import { LinearGradient } from "expo-linear-gradient";
import { MyTabBar } from "@components/bottom-tabs";
import { tabs } from "../types";
import { COLORS } from "@constants/colors";

interface TaskData {
    id: number;
    name: string;
    start: number;
    end: number;
    notes: number;
}

type NavigationProps = NativeStackNavigationProp<TaskParamList>

export default function TaskListScreen() {
    const db = useSQLiteContext();    
    const [tasks, setTasks] = useState<TaskData[]>([])
    const [modalOpen, setModalOpen] = useState(false)
    const [currentItem, setCurrentItem] = useState<TaskData>()
    const navigation = useNavigation<NavigationProps>();

    const getTaskData = async() => {
        const data: any = await Task.readAll(db)
        setTasks(data)
    }

    useFocusEffect(
        useCallback(() => {
            getTaskData()
            console.log(tasks)
        }, [])
    )
            
    const columns = [
        { key: "name", title: "Item Name" },
        { key: "start", title: "Start Time", msDate: true },
        {
            key: "delete",
            title: "Delete",
            render: (item) => (
            <Button
                title="Delete"
                onPress={() => {
                    Alert.alert(
                        'Confirm Deletion',
                        'Are you sure you want to delete this task?',
                        [
                            {
                                text: 'yes', 
                                onPress: () => {
                                    Task.destroy(db, item.id)
                                    getTaskData()
                                }, 
                                style: 'destructive'
                            }, 
                            {text: 'no', style: 'cancel'}
                        ]
                    )
                    
                }}
                color="red"
            />
            ),
        },
    ];


    function openModal(item: TaskData) {
        setCurrentItem(item)
        console.log(currentItem)
        setModalOpen(true)
    }
    


    return(
      <ScreenPrimative edges={[]}>
          <View style={styles.container}>	
                  <LinearGradient
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0.3, y: 0.9 }}
                      colors={COLORS.BACKGROUND_GRADIENT.PRIMARY}
                      style={{ flex: 1, padding: 16}}
                  >
                <Surface style={styles.surfaceMetaContainer}>
                  <Surface style={styles.surfaceContainer}>
                    {tasks && tasks.length > 0 ? (
                        <>
                        <ScrollableDataTable 
                            data={tasks? tasks : []}
                            columns={columns}
                            headerTextStyle={{ textAlign: 'center', color: 'rgba(255,255,255,0.7)', textShadowColor:'blue', textShadowRadius: 4 }}
                            cellTextStyle={{ textAlign: 'center', color: 'white', textShadowColor: 'black', textShadowRadius:4 }}
                            headerStyle={{ backgroundColor: 'rgba(255,55,55,0.7)', }}
                            onRowPress={(item) => {openModal(item)}}
                        />
                        {modalOpen && (
                            <TaskModal
                                visible={modalOpen}
                                setModalOpen={setModalOpen}
                                item={currentItem}
                            />
                        )}
                        </>
                        ) : (
                        <>
                          <Text style={{ textAlign: 'center', color: '#fff', textShadowColor: 'black', textShadowRadius: 4 }}> 
                            No tasks yet!
                          </Text>
                        </>
                        )}
                    </Surface>
                </Surface>
            </LinearGradient>
          </View>
        <MyTabBar navigation={navigation} state={navigation.getState()} tabs={tabs}/>
        
      </ScreenPrimative>
    )

}


const styles = StyleSheet.create({
  container: { flex: 1 },
  text: { fontSize: 20, marginBottom: 20 },
  form: {
    backgroundColor: 'rgba(0, 17, 255, 0.3)',
    width:66    
  },
  backgroundImage: {
    flex: 1
  },
  input: {
    // margin: 8,
    // padding: 8,
    // gap: 16,
    fontSize: 16
  },
  
  surface: {
    padding: 8,
    backgroundColor: 'white',
    // margin: 8
  },
  surfaceContainer: {
    padding: 16,
    backgroundColor: 'rgba(56,185,255,0.3)'
  },
  surfaceMetaContainer: {
    backgroundColor: 'rgba(55,255,55,0.4)',
  },
  title: {
    fontSize: 24,
    textAlign:  'center',
    fontWeight: 'bold',
    color: 'red',
    textShadowColor: 'blue',
    textShadowRadius: 16,
  },
  subtitle: {
    fontSize: 18,
    textAlign:  'center',
    fontWeight: 'bold',
    color: 'red',
    textShadowColor: 'blue',
    textShadowRadius: 16,
  },
measurementBox: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  gap: 8, // space between inputs (RN 0.71+)
  paddingHorizontal: 8,
},

measurementInput: {
  flex: 1,          // take equal space
  minWidth: 120,    // never smaller than 120px
  maxWidth: 180,    // optional: never bigger than 180px
},

   measurementContainer: {
    display: 'flex',
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    padding: 10,
  },
  item: {
    width: "30%",        // 3 items per row
    aspectRatio: 1,      // makes it square
    marginBottom: 10,
    backgroundColor: "#4682B4",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
  },
  measurementText: {
    color: "white",
    fontWeight: "bold",
  },
  measurementFloatInput: {
    width: 144
  }
});
