import { Platform } from 'react-native';

const dbModule = Platform.OS === 'web'
  ? require('./db.web')
  : require('./db.native');

export const setupDB = dbModule.setupDB;
export const getAllItems = dbModule.getAllItems;
export const getItemByBarcode = dbModule.getItemByBarcode;
export const addItem = dbModule.addItem;
export const updateItem = dbModule.updateItem;
export const updateQuantity = dbModule.updateQuantity;
export const deleteItem = dbModule.deleteItem;
export const seedSampleData = dbModule.seedSampleData;
export const clearAllData = dbModule.clearAllData;
export const generateCSV = dbModule.generateCSV;
