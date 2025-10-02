import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '../components/ui/dialog';
import { ArrowLeft, TrendingUp, ShoppingBag, Users, DollarSign, Plus, Edit, Trash2, BarChart3 } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState({});
  const [menuItems, setMenuItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [newItem, setNewItem] = useState({
    name: '',
    category: '',
    price: '',
    description: '',
    ingredients: '',
    image_url: ''
  });

  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem('token');
    const userType = localStorage.getItem('userType');
    
    if (!token || userType !== 'admin') {
      navigate('/admin');
      return;
    }

    fetchData();
  }, [navigate]);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');
      const [statsResponse, menuResponse, ordersResponse] = await Promise.all([
        axios.get(`${API}/stats`, { headers: { Authorization: `Bearer ${token}` } }),
        axios.get(`${API}/menu`),
        axios.get(`${API}/orders`, { headers: { Authorization: `Bearer ${token}` } })
      ]);
      
      setStats(statsResponse.data);
      setMenuItems(menuResponse.data);
      setOrders(ordersResponse.data);
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('userType');
        navigate('/admin');
        toast.error('Session expired. Please login again.');
      } else {
        toast.error('Failed to fetch data');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleAddItem = async () => {
    try {
      const token = localStorage.getItem('token');
      const itemData = {
        ...newItem,
        price: parseFloat(newItem.price),
        ingredients: newItem.ingredients.split(',').map(item => item.trim())
      };

      await axios.post(`${API}/menu`, itemData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast.success('Menu item added successfully');
      setIsAddDialogOpen(false);
      setNewItem({ name: '', category: '', price: '', description: '', ingredients: '', image_url: '' });
      fetchData();
    } catch (error) {
      toast.error('Failed to add menu item');
    }
  };

  const handleUpdateItem = async () => {
    try {
      const token = localStorage.getItem('token');
      const itemData = {
        ...editingItem,
        price: parseFloat(editingItem.price),
        ingredients: Array.isArray(editingItem.ingredients) 
          ? editingItem.ingredients 
          : editingItem.ingredients.split(',').map(item => item.trim())
      };

      await axios.put(`${API}/menu/${editingItem.id}`, itemData, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast.success('Menu item updated successfully');
      setEditingItem(null);
      fetchData();
    } catch (error) {
      toast.error('Failed to update menu item');
    }
  };

  const handleDeleteItem = async (itemId) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;

    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${API}/menu/${itemId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      toast.success('Menu item deleted successfully');
      fetchData();
    } catch (error) {
      toast.error('Failed to delete menu item');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    navigate('/');
  };

  const categories = ['Starters', 'Continental', 'Chinese', 'Japanese', 'Indian', 'Beverages'];

  // Sample food images
  const sampleImages = [
    'https://images.unsplash.com/photo-1600891964599-f61ba0e24092',
    'https://images.unsplash.com/photo-1651440204227-a9a5b9d19712', 
    'https://images.unsplash.com/photo-1550367363-ea12860cc124',
    'https://images.unsplash.com/photo-1502998070258-dc1338445ac2',
    'https://images.pexels.com/photos/262978/pexels-photo-262978.jpeg',
    'https://images.pexels.com/photos/958545/pexels-photo-958545.jpeg',
    'https://images.unsplash.com/photo-1671048116414-67585c932b8f',
    'https://images.unsplash.com/photo-1671393071133-7c654123b162'
  ];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner h-8 w-8 border-4 border-orange-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700 p-4">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              onClick={() => navigate('/')}
              className="text-gray-400 hover:text-white"
              data-testid="back-to-home"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Home
            </Button>
            <h1 className="text-2xl font-bold text-white">Admin Dashboard</h1>
          </div>
          
          <Button
            onClick={handleLogout}
            variant="outline"
            className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
            data-testid="logout-button"
          >
            Logout
          </Button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="glass-effect border-gray-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-green-400 text-lg flex items-center">
                <DollarSign className="h-5 w-5 mr-2" />
                Revenue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white" data-testid="total-revenue">
                ${stats.total_revenue?.toFixed(2) || '0.00'}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect border-gray-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-blue-400 text-lg flex items-center">
                <ShoppingBag className="h-5 w-5 mr-2" />
                Total Orders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white" data-testid="total-orders">
                {stats.total_orders || 0}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect border-gray-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-yellow-400 text-lg flex items-center">
                <Users className="h-5 w-5 mr-2" />
                Pending Orders
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white" data-testid="pending-orders">
                {stats.pending_orders || 0}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect border-gray-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-purple-400 text-lg flex items-center">
                <BarChart3 className="h-5 w-5 mr-2" />
                Menu Items
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white" data-testid="menu-items-count">
                {stats.total_menu_items || 0}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="menu" className="space-y-6">
          <TabsList className="bg-gray-800 border-gray-700">
            <TabsTrigger value="menu" className="data-[state=active]:bg-orange-500">
              Menu Management
            </TabsTrigger>
            <TabsTrigger value="orders" className="data-[state=active]:bg-orange-500">
              Order History
            </TabsTrigger>
          </TabsList>

          {/* Menu Management */}
          <TabsContent value="menu">
            <div className="space-y-6">
              <div className="flex justify-between items-center">
                <h2 className="text-xl font-bold text-white">Menu Items</h2>
                <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
                  <DialogTrigger asChild>
                    <Button className="gradient-orange" data-testid="add-menu-item">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Menu Item
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Add New Menu Item</DialogTitle>
                      <DialogDescription>
                        Create a new menu item for the restaurant
                      </DialogDescription>
                    </DialogHeader>
                    <div className="grid gap-4 py-4">
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="name">Name</Label>
                          <Input
                            id="name"
                            value={newItem.name}
                            onChange={(e) => setNewItem({...newItem, name: e.target.value})}
                            className="bg-gray-700 border-gray-600"
                          />
                        </div>
                        <div>
                          <Label htmlFor="category">Category</Label>
                          <Select value={newItem.category} onValueChange={(value) => setNewItem({...newItem, category: value})}>
                            <SelectTrigger className="bg-gray-700 border-gray-600">
                              <SelectValue placeholder="Select category" />
                            </SelectTrigger>
                            <SelectContent className="bg-gray-800 border-gray-600">
                              {categories.map((cat) => (
                                <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Label htmlFor="price">Price ($)</Label>
                          <Input
                            id="price"
                            type="number"
                            step="0.01"
                            value={newItem.price}
                            onChange={(e) => setNewItem({...newItem, price: e.target.value})}
                            className="bg-gray-700 border-gray-600"
                          />
                        </div>
                        <div>
                          <Label htmlFor="image_url">Image URL</Label>
                          <Select value={newItem.image_url} onValueChange={(value) => setNewItem({...newItem, image_url: value})}>
                            <SelectTrigger className="bg-gray-700 border-gray-600">
                              <SelectValue placeholder="Select image" />
                            </SelectTrigger>
                            <SelectContent className="bg-gray-800 border-gray-600">
                              {sampleImages.map((img, index) => (
                                <SelectItem key={index} value={img}>Image {index + 1}</SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </div>
                      <div>
                        <Label htmlFor="description">Description</Label>
                        <Textarea
                          id="description"
                          value={newItem.description}
                          onChange={(e) => setNewItem({...newItem, description: e.target.value})}
                          className="bg-gray-700 border-gray-600"
                        />
                      </div>
                      <div>
                        <Label htmlFor="ingredients">Ingredients (comma separated)</Label>
                        <Input
                          id="ingredients"
                          value={newItem.ingredients}
                          onChange={(e) => setNewItem({...newItem, ingredients: e.target.value})}
                          className="bg-gray-700 border-gray-600"
                          placeholder="Ingredient 1, Ingredient 2, ..."
                        />
                      </div>
                    </div>
                    <div className="flex justify-end space-x-2">
                      <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                        Cancel
                      </Button>
                      <Button onClick={handleAddItem} className="gradient-orange">
                        Add Item
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              <div className="grid gap-4">
                {menuItems.map((item) => (
                  <Card key={item.id} className="glass-effect border-gray-700" data-testid={`menu-item-${item.id}`}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-4">
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="w-20 h-20 object-cover rounded-lg"
                            onError={(e) => {
                              e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400';
                            }}
                          />
                          <div>
                            <h3 className="text-lg font-semibold text-white">{item.name}</h3>
                            <Badge className="bg-orange-500 text-white mb-2">
                              {item.category}
                            </Badge>
                            <p className="text-gray-300 text-sm mb-2">{item.description}</p>
                            <p className="text-gray-400 text-xs">
                              Ingredients: {Array.isArray(item.ingredients) ? item.ingredients.join(', ') : item.ingredients}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center space-x-4">
                          <div className="text-right">
                            <div className="text-2xl font-bold text-orange-400">
                              ${item.price.toFixed(2)}
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setEditingItem({
                                  ...item,
                                  ingredients: Array.isArray(item.ingredients) 
                                    ? item.ingredients.join(', ') 
                                    : item.ingredients
                                });
                              }}
                              className="border-gray-600 text-white hover:bg-gray-700"
                              data-testid={`edit-${item.id}`}
                            >
                              <Edit className="h-3 w-3" />
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleDeleteItem(item.id)}
                              className="border-red-500 text-red-400 hover:bg-red-500 hover:text-white"
                              data-testid={`delete-${item.id}`}
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* Order History */}
          <TabsContent value="orders">
            <div className="space-y-6">
              <h2 className="text-xl font-bold text-white">Order History</h2>
              <div className="grid gap-4">
                {orders.map((order) => (
                  <Card key={order.id} className="glass-effect border-gray-700" data-testid={`order-history-${order.id}`}>
                    <CardContent className="p-6">
                      <div className="flex justify-between items-start">
                        <div>
                          <h3 className="text-lg font-semibold text-white mb-2">
                            Table {order.table_number}
                          </h3>
                          <div className="space-y-1">
                            {order.items.map((item, index) => (
                              <p key={index} className="text-sm text-gray-300">
                                {item.quantity}x {item.name} - ${(item.price * item.quantity).toFixed(2)}
                              </p>
                            ))}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="text-xl font-bold text-orange-400 mb-2">
                            ${order.total_price.toFixed(2)}
                          </div>
                          <Badge className={`mb-2 ${
                            order.status === 'served' ? 'bg-green-500' : 
                            order.status === 'pending' ? 'bg-yellow-500' : 'bg-gray-500'
                          }`}>
                            {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                          </Badge>
                          <p className="text-xs text-gray-400">
                            {new Date(order.created_at).toLocaleString()}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Edit Dialog */}
      {editingItem && (
        <Dialog open={!!editingItem} onOpenChange={() => setEditingItem(null)}>
          <DialogContent className="bg-gray-800 border-gray-700 text-white max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Menu Item</DialogTitle>
              <DialogDescription>
                Update the menu item details
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-name">Name</Label>
                  <Input
                    id="edit-name"
                    value={editingItem.name}
                    onChange={(e) => setEditingItem({...editingItem, name: e.target.value})}
                    className="bg-gray-700 border-gray-600"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-category">Category</Label>
                  <Select value={editingItem.category} onValueChange={(value) => setEditingItem({...editingItem, category: value})}>
                    <SelectTrigger className="bg-gray-700 border-gray-600">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-600">
                      {categories.map((cat) => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="edit-price">Price ($)</Label>
                  <Input
                    id="edit-price"
                    type="number"
                    step="0.01"
                    value={editingItem.price}
                    onChange={(e) => setEditingItem({...editingItem, price: e.target.value})}
                    className="bg-gray-700 border-gray-600"
                  />
                </div>
                <div>
                  <Label htmlFor="edit-image">Image URL</Label>
                  <Select value={editingItem.image_url} onValueChange={(value) => setEditingItem({...editingItem, image_url: value})}>
                    <SelectTrigger className="bg-gray-700 border-gray-600">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-600">
                      {sampleImages.map((img, index) => (
                        <SelectItem key={index} value={img}>Image {index + 1}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div>
                <Label htmlFor="edit-description">Description</Label>
                <Textarea
                  id="edit-description"
                  value={editingItem.description}
                  onChange={(e) => setEditingItem({...editingItem, description: e.target.value})}
                  className="bg-gray-700 border-gray-600"
                />
              </div>
              <div>
                <Label htmlFor="edit-ingredients">Ingredients (comma separated)</Label>
                <Input
                  id="edit-ingredients"
                  value={editingItem.ingredients}
                  onChange={(e) => setEditingItem({...editingItem, ingredients: e.target.value})}
                  className="bg-gray-700 border-gray-600"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setEditingItem(null)}>
                Cancel
              </Button>
              <Button onClick={handleUpdateItem} className="gradient-orange">
                Update Item
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};

export default AdminDashboard;