import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/card';
import { Users, UserCheck, Shield } from 'lucide-react';

const LandingPage = () => {
  const navigate = useNavigate();

  const roles = [
    {
      title: 'Customer',
      description: 'Browse menu, place orders, and enjoy your dining experience',
      icon: <Users className="h-12 w-12 text-orange-500" />,
      path: '/customer',
      gradient: 'gradient-orange',
      testId: 'customer-option'
    },
    {
      title: 'Server',
      description: 'Manage table orders, track status, and serve customers',
      icon: <UserCheck className="h-12 w-12 text-blue-500" />,
      path: '/server',
      gradient: 'gradient-blue',
      testId: 'server-option'
    },
    {
      title: 'Admin',
      description: 'Manage menu, view analytics, and control restaurant operations',
      icon: <Shield className="h-12 w-12 text-purple-500" />,
      path: '/admin',
      gradient: 'gradient-purple',
      testId: 'admin-option'
    }
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="max-w-6xl w-full">
        {/* Header */}
        <div className="text-center mb-16 fade-in">
          <h1 className="text-6xl font-bold mb-6 bg-gradient-to-r from-orange-500 to-orange-300 bg-clip-text text-transparent">
            FoodSync
          </h1>
          <p className="text-xl text-gray-300 max-w-2xl mx-auto">
            Smart restaurant ordering system designed for seamless dining experiences
          </p>
        </div>

        {/* Role Selection Cards */}
        <div className="grid md:grid-cols-3 gap-8">
          {roles.map((role, index) => (
            <Card 
              key={role.title}
              className="glass-effect border-gray-700 card-hover cursor-pointer fade-in"
              style={{ animationDelay: `${index * 0.2}s` }}
              onClick={() => navigate(role.path)}
              data-testid={role.testId}
            >
              <CardHeader className="text-center pb-4">
                <div className="flex justify-center mb-4">
                  {role.icon}
                </div>
                <CardTitle className="text-2xl font-bold text-white">
                  {role.title}
                </CardTitle>
              </CardHeader>
              <CardContent className="text-center">
                <CardDescription className="text-gray-300 mb-6 text-base">
                  {role.description}
                </CardDescription>
                <Button 
                  className={`w-full ${role.gradient} hover:scale-105 transition-transform`}
                  data-testid={`${role.testId}-button`}
                >
                  Enter as {role.title}
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Footer */}
        <div className="text-center mt-16 fade-in" style={{ animationDelay: '0.8s' }}>
          <p className="text-gray-400">
            Welcome to FoodSync - Your smart restaurant companion
          </p>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;