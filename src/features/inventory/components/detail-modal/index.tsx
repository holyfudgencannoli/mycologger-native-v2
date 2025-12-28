// import Item from '@features/raw-materials/types/raw-material';
import { NavigationProp, RouteProp, useFocusEffect, useNavigation, useRoutePath } from '@react-navigation/native';
import React, { useCallback, useState } from 'react';
import { View, Modal, Text, StyleSheet, TouchableOpacity, FlatList, Alert, Image, Dimensions } from 'react-native';
import * as Item from '@features/items/services/item-repository'
import * as PurchLogs from '@features/purchase-logs/services/purchase-log-repository'
import * as Vendor from '@features/vendors/services/vendor-repository'
import { useSQLiteContext } from 'expo-sqlite';
import { PurchaseLogType } from '@features/purchase-logs/types';
import Button from '@components/button';
import { ItemType } from '@features/items/types';
import { PurchaseLogData } from '@features/purchase-logs/types';
import { LinearGradient } from 'expo-linear-gradient';
import * as cnv from '@utils/unitConversion'
import { InventoryParamList } from '@navigation/types';
import { CaseHelper } from '@utils/case-helper';

type NavigationProps = RouteProp<InventoryParamList, 'Raw Materials'>


export const PurchaseLogsModal = ({ visible, setModalOpen, item}: {visible: boolean, setModalOpen: (arg0: boolean) => void, item: ItemType}) => {
    const [purchaseLogs, setPurchaseLogs] = useState<{ item: ItemType, log: PurchaseLogData, vendor: Vendor.VendorType  }[]>([]);
    const [vendors, setVendors] = useState([]);
    const db = useSQLiteContext();
    const navigation = useNavigation<NavigationProp<InventoryParamList>>();
    const path = useRoutePath();
    const screenName = decodeURIComponent(path.split('/')[3]) as keyof InventoryParamList

    const closeModal = () => {
        // Close the modal (e.g., using a parent component's state)
        setModalOpen(false)
        console.log('Modal closed'); // Replace with your actual close logic
    };

    const getPurchaseLogs = async() => {
        const logs = await PurchLogs.getByItemId(db, 'raw_material', item.id)
        const material = await Item.getById(db, item.id)
        const vendorAddedLogs: {item: ItemType, log: PurchaseLogData, vendor: Vendor.VendorType}[] = []            
        for (let i = 0; i < logs.length; i++) {
            const current = logs[i];
            const vendorId = current.vendor_id
            const vendor: Vendor.VendorType = await Vendor.getById(db, vendorId)
            vendorAddedLogs.push({ item: {...item}, log: {...current}, vendor: {...vendor}})
        }
        setPurchaseLogs(vendorAddedLogs)
        console.log(vendorAddedLogs)

    }

    useFocusEffect(
        useCallback(() => {
            getPurchaseLogs()
            console.log(decodeURIComponent(path.split('/')[3]))
        }, [])
    )

    
        const handleDelete = (id: number, type: string) => {
            Alert.alert(
                "Delete entry",
                "Are you sure you want to remove this time record?",
                [
                    { text: "Cancel", style: "cancel" },
                    {
                    text: "Delete",
                    style: "destructive",
                    onPress: async() => {
                        const log = await PurchLogs.getById(
                            db,
                            id
                        )
                        const item = await Item.getById(
                            db,
                            log.item_id
                        )

                        const created_at = new Date().getTime()
                        const log_amount = cnv.convertFromBase({
                            value: 
                                cnv.convertToBase({ value: item.amount_on_hand, from: item.inventory_unit  }) 
                                - (cnv.convertToBase({ value: (log.purchase_amount * log.inventory_amount), from: log.inventory_unit })),
                            to: 
                                item.inventory_unit
                        })
                        const log_unit = item.inventory_unit
                        const itemId = await Item.update(
                            db,
                            {
                                id: log.item_id, 
                                amount_on_hand: log_amount,
                                inventory_unit: log_unit,
                                last_updated: created_at
                            }

                        )
                        await PurchLogs.destroy(db, type, id)
                        navigation.navigate(screenName)
                    },
                    },
                ],
                { cancelable: true }
            );
        };
            const size = Dimensions.get("window").width / 3.5;
            
            

    return (
        <View style={styles.modalContainer} >

            <Modal
                style={{ height: 'auto' }}
                transparent={true}
                animationType="slide"
                onRequestClose={() => {}} // Handle outside tap to close modal
                visible={visible} // Make sure the modal is visible initially
            >
                
                <LinearGradient
                    start={{ x: 0, y: 0 }}
                    end={{ x: 0.3, y: 0.9 }}
                    colors={['#f4F8', '#00fc', '#0578']}
                    style={{ marginRight: 'auto', marginLeft: 'auto', marginTop: '20%', padding: 16, borderRadius: 4, height: 'auto', width: '72%', justifyContent: 'center', alignItems: 'center' }}
                >
                    <View style={{ marginBottom: 'auto', marginRight: 'auto' }}>
                        <Text style={styles.headerText}>Purchase Logs</Text>
                        <Text style={styles.subheaderText}>Purchase logs will appear below</Text>
                    
                    {purchaseLogs.map((item, index) => {
                        return(
                            <View key={index} style={styles.logItem}>
                                <View style={styles.logItemContent}>
                                    <Text style={styles.text}>{new Date(item.log.purchase_date).toLocaleDateString('en-GB',{
                                        month: 'short',
                                        day: 'numeric',
                                        year: 'numeric'
                                    })}</Text>
                                    <Text style={styles.text}>{new Date(item ? item.log.purchase_date : null).toLocaleTimeString()}</Text>
                                    <Text style={styles.text}>as of {item? new Date(item.item.last_updated).toLocaleDateString('en-gb', {
                                        month: 'short',
                                        day: 'numeric',
                                        year: '2-digit'
                                    }) : null}</Text>
                                    <Text style={styles.text}>{item? item.item.name : null}</Text>
                                    {/* <Text style={styles.text}>${item? item.log.cost.toFixed(2) : null}</Text> */}
                                    {/* {item.log.notes && <Text>{item.log.notes}</Text>} */}
                                    <Button
                                        viewStyle={{  }}
                                        title="Delete"
                                        color="#d32f2f"          // red – feel free to change
                                        onPress={() => handleDelete(item.log.id, item.item.type)}
                                    />
                                </View>
                                <View style={ styles.imageContainer }>
                                    <Image 
                                        style={{ width: size, height: size }}
                                        source={{ uri: item.log.receipt_uri }}
                                    />
                                </View>
                                
                            </View>
                        )}
                    )}
                    </View>
                    <TouchableOpacity style={styles.closeButton} onPress={closeModal}>
                        <Text style={styles.closeButtonText}>Close</Text>
                    </TouchableOpacity>
                </LinearGradient>
            </Modal>
        </View>
    );
};

const styles = StyleSheet.create({
    modalContainer: {
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        backgroundColor: 'white',
        borderRadius: 10,
        padding: 20,
        margin: 20,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.3,
        shadowRadius: 4,
    },
    text: {
        color: 'white'
    },
    headerText: {
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 'auto',
        color: 'white'
    },

    subheaderText: {
        fontSize: 12,
        // fontWeight: 'bold',
        marginBottom: 'auto',
        color: 'white'

    },
    logItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 16,
        // borderBottomWidth: 1,
        // borderBottomColor: '#ccc',
    },
    logItemContent: {
        flexDirection: 'column',
        justifyContent: 'space-between',
        paddingVertical: 8
    },
    logItemText: {
        color: 'white',
        fontSize: 16
    },
    imageContainer: {
        padding: 16,
        justifyContent: 'flex-end'
    },
    closeButton: {
        backgroundColor: 'red',
        borderRadius: 5,
        paddingHorizontal: 10,
        paddingVertical: 5,
        marginTop: 35
    },
    closeButtonText: {
        color: 'white',
        fontSize: 14,
    },
});

export default PurchaseLogsModal;
        
