import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const LoginPage = ({ userType }) => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const response = await axios.post(`${API}/auth/login`, formData);
      
      if (response.data.token) {
        // Store token in localStorage
        localStorage.setItem('token', response.data.token);
        localStorage.setItem('userType', response.data.user_type);
        
        toast.success(response.data.message);
        
        // Navigate to appropriate dashboard
        if (response.data.user_type === 'server') {
          navigate('/server/dashboard');
        } else if (response.data.user_type === 'admin') {
          navigate('/admin/dashboard');
        }
      }
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const placeholderCredentials = {
    server: { username: 'waiter', password: 'waiter' },
    admin: { username: 'admin', password: 'admin' }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={() => navigate('/')}
          className="mb-8 text-gray-400 hover:text-white"
          data-testid="back-button"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Button>

        {/* Login Card */}
        <Card className="glass-effect border-gray-700 fade-in">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-white">
              {userType === 'server' ? 'Server Login' : 'Admin Login'}
            </CardTitle>
            <CardDescription className="text-gray-300">
              Enter your credentials to access the dashboard
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="username" className="text-white">Username</Label>
                <Input
                  id="username"
                  name="username"
                  type="text"
                  value={formData.username}
                  onChange={handleInputChange}
                  placeholder={placeholderCredentials[userType].username}
                  className="bg-gray-800 border-gray-600 text-white placeholder-gray-400"
                  data-testid="username-input"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-white">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder={placeholderCredentials[userType].password}
                  className="bg-gray-800 border-gray-600 text-white placeholder-gray-400"
                  data-testid="password-input"
                  required
                />
              </div>

              <Button
                type="submit"
                className="w-full gradient-orange hover:scale-105 transition-transform"
                disabled={isLoading}
                data-testid="login-button"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Signing In...
                  </>
                ) : (
                  'Sign In'
                )}
              </Button>
            </form>

            {/* Demo Credentials */}
            <div className="mt-6 p-4 bg-gray-800 rounded-lg">
              <h4 className="text-sm font-semibold text-gray-300 mb-2">Demo Credentials:</h4>
              <p className="text-xs text-gray-400">
                Username: <span className="text-white">{placeholderCredentials[userType].username}</span>
                <br />
                Password: <span className="text-white">{placeholderCredentials[userType].password}</span>
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default LoginPage;
