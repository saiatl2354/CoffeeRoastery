import { createContext, useContext, useState, useCallback } from 'react';
import inventoryData from '../data/inventory.json';
import ordersData from '../data/orders.json';
import customersData from '../data/customers.json';
import productionData from '../data/production.json';
import activityLogData from '../data/activityLog.json';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [inventory, setInventory] = useState(inventoryData);
  const [orders, setOrders] = useState(ordersData);
  const [customers, setCustomers] = useState(customersData);
  const [production, setProduction] = useState(productionData);
  const [activityLog, setActivityLog] = useState(activityLogData);

  const addLog = useCallback((user, action, entity, detail, category) => {
    const newLog = {
      id: `LOG-${String(activityLog.length + 89).padStart(4, '0')}`,
      timestamp: new Date().toISOString(),
      user,
      action,
      entity,
      detail,
      category,
    };
    setActivityLog(prev => [newLog, ...prev]);
  }, [activityLog.length]);

  // Inventory actions
  const updateInventoryItem = useCallback((id, updates) => {
    setInventory(prev => prev.map(item => item.id === id ? { ...item, ...updates } : item));
    addLog('Admin', 'inventory_updated', id, `Inventory item ${id} updated`, 'inventory');
  }, [addLog]);

  const addInventoryItem = useCallback((item) => {
    const newItem = { ...item, id: `INV-${String(inventory.length + 9).padStart(3, '0')}` };
    setInventory(prev => [...prev, newItem]);
    addLog('Admin', 'inventory_created', newItem.id, `New item added: ${newItem.name}`, 'inventory');
    return newItem;
  }, [inventory.length, addLog]);

  const deleteInventoryItem = useCallback((id) => {
    const item = inventory.find(i => i.id === id);
    setInventory(prev => prev.filter(i => i.id !== id));
    addLog('Admin', 'inventory_deleted', id, `Item deleted: ${item?.name}`, 'inventory');
  }, [inventory, addLog]);

  // Order actions
  const updateOrder = useCallback((id, updates) => {
    setOrders(prev => prev.map(o => o.id === id ? { ...o, ...updates } : o));
    addLog('Admin', 'order_status_update', id, `Order ${id} updated`, 'orders');
  }, [addLog]);

  const addOrder = useCallback((order) => {
    const newOrder = { ...order, id: `ORD-2024-${String(orders.length + 143).padStart(4, '0')}` };
    setOrders(prev => [newOrder, ...prev]);
    addLog('Admin', 'order_created', newOrder.id, `New order created for ${newOrder.customer_name}`, 'orders');
    return newOrder;
  }, [orders.length, addLog]);

  const deleteOrder = useCallback((id) => {
    setOrders(prev => prev.filter(o => o.id !== id));
    addLog('Admin', 'order_deleted', id, `Order ${id} deleted`, 'orders');
  }, [addLog]);

  // Customer actions
  const updateCustomer = useCallback((id, updates) => {
    setCustomers(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
    addLog('Admin', 'customer_updated', id, `Customer ${id} updated`, 'customers');
  }, [addLog]);

  const addCustomer = useCallback((customer) => {
    const newCustomer = { ...customer, id: `CUST-${String(customers.length + 9).padStart(3, '0')}` };
    setCustomers(prev => [...prev, newCustomer]);
    addLog('Admin', 'customer_created', newCustomer.id, `New customer added: ${newCustomer.name}`, 'customers');
    return newCustomer;
  }, [customers.length, addLog]);

  const deleteCustomer = useCallback((id) => {
    const customer = customers.find(c => c.id === id);
    setCustomers(prev => prev.filter(c => c.id !== id));
    addLog('Admin', 'customer_deleted', id, `Customer deleted: ${customer?.name}`, 'customers');
  }, [customers, addLog]);

  // Production actions
  const updateProduction = useCallback((id, updates) => {
    setProduction(prev => prev.map(p => p.id === id ? { ...p, ...updates } : p));
    addLog('Admin', 'production_updated', id, `Roast batch ${id} updated`, 'production');
  }, [addLog]);

  const addProduction = useCallback((batch) => {
    const newBatch = { ...batch, id: `ROAST-2024-${String(production.length + 49).padStart(4, '0')}` };
    setProduction(prev => [newBatch, ...prev]);
    addLog('Admin', 'roast_scheduled', newBatch.id, `New roast scheduled: ${newBatch.coffee_name}`, 'production');
    return newBatch;
  }, [production.length, addLog]);

  const deleteProduction = useCallback((id) => {
    setProduction(prev => prev.filter(p => p.id !== id));
    addLog('Admin', 'production_deleted', id, `Roast batch ${id} removed`, 'production');
  }, [addLog]);

  return (
    <AppContext.Provider value={{
      inventory, orders, customers, production, activityLog,
      updateInventoryItem, addInventoryItem, deleteInventoryItem,
      updateOrder, addOrder, deleteOrder,
      updateCustomer, addCustomer, deleteCustomer,
      updateProduction, addProduction, deleteProduction,
      addLog,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
