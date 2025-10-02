import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Badge } from '../components/ui/badge';
import { ArrowLeft, Clock, CheckCircle, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ServerDashboard = () => {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem('token');
    const userType = localStorage.getItem('userType');
    
    if (!token || userType !== 'server') {
      navigate('/server');
      return;
    }

    fetchOrders();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchOrders, 30000);
    return () => clearInterval(interval);
  }, [navigate]);

  const fetchOrders = async (showRefreshLoader = false) => {
    if (showRefreshLoader) setRefreshing(true);
    
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${API}/orders`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      setOrders(response.data);
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem('token');
        localStorage.removeItem('userType');
        navigate('/server');
        toast.error('Session expired. Please login again.');
      } else {
        toast.error('Failed to fetch orders');
      }
    } finally {
      setLoading(false);
      if (showRefreshLoader) setRefreshing(false);
    }
  };

  const markAsServed = async (orderId) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(
        `${API}/orders/${orderId}/status?status=served`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      
      toast.success('Order marked as served');
      fetchOrders();
    } catch (error) {
      toast.error('Failed to update order status');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userType');
    navigate('/');
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending':
        return 'bg-yellow-500';
      case 'preparing':
        return 'bg-blue-500';
      case 'served':
        return 'bg-green-500';
      case 'cancelled':
        return 'bg-red-500';
      default:
        return 'bg-gray-500';
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading-spinner h-8 w-8 border-4 border-orange-500 border-t-transparent rounded-full"></div>
      </div>
    );
  }

  const pendingOrders = orders.filter(order => order.status === 'pending');
  const servedOrders = orders.filter(order => order.status === 'served');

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
            <h1 className="text-2xl font-bold text-white">Server Dashboard</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button
              onClick={() => fetchOrders(true)}
              variant="outline"
              className="border-gray-600 text-white hover:bg-gray-700"
              disabled={refreshing}
              data-testid="refresh-orders"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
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
      </div>

      <div className="max-w-7xl mx-auto p-6">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <Card className="glass-effect border-gray-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-yellow-400 text-lg">Pending Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white" data-testid="pending-count">
                {pendingOrders.length}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect border-gray-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-green-400 text-lg">Served Today</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white" data-testid="served-count">
                {servedOrders.length}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-effect border-gray-700">
            <CardHeader className="pb-2">
              <CardTitle className="text-blue-400 text-lg">Total Orders</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white" data-testid="total-count">
                {orders.length}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Orders Section */}
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white">All Orders</h2>
            <Badge variant="outline" className="border-gray-600 text-gray-300">
              Auto-refreshes every 30 seconds
            </Badge>
          </div>

          {orders.length === 0 ? (
            <Card className="glass-effect border-gray-700">
              <CardContent className="py-12 text-center">
                <Clock className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-400">No orders yet</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid gap-4">
              {orders.map((order) => (
                <Card 
                  key={order.id} 
                  className="glass-effect border-gray-700"
                  data-testid={`order-${order.id}`}
                >
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-white">
                        Table {order.table_number}
                      </CardTitle>
                      <div className="flex items-center space-x-2">
                        <Badge 
                          className={`${getStatusColor(order.status)} text-white`}
                          data-testid={`order-status-${order.id}`}
                        >
                          {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                        </Badge>
                        <span className="text-sm text-gray-400">
                          {formatDate(order.created_at)}
                        </span>
                      </div>
                    </div>
                    <CardDescription className="text-orange-400 font-semibold">
                      Total: ${order.total_price.toFixed(2)}
                    </CardDescription>
                  </CardHeader>
                  
                  <CardContent>
                    <div className="space-y-2 mb-4">
                      <h4 className="text-sm font-semibold text-gray-300">Order Items:</h4>
                      {order.items.map((item, index) => (
                        <div 
                          key={index} 
                          className="flex justify-between text-sm"
                          data-testid={`order-item-${order.id}-${index}`}
                        >
                          <span className="text-gray-300">
                            {item.quantity}x {item.name}
                          </span>
                          <span className="text-gray-400">
                            ${(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                    </div>

                    {order.status === 'pending' && (
                      <Button
                        onClick={() => markAsServed(order.id)}
                        className="gradient-orange hover:scale-105 transition-transform"
                        data-testid={`mark-served-${order.id}`}
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Mark as Served
                      </Button>
                    )}

                    {order.status === 'served' && order.served_at && (
                      <p className="text-sm text-green-400">
                        ✓ Served at {formatDate(order.served_at)}
                      </p>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ServerDashboard;