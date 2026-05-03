// frontend/src/pages/Dashboard.js
import React, { useState, useEffect } from 'react';
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  LinearProgress,
  Paper,
} from '@mui/material';
import {
  People,
  Home,
  Timeline,
  Receipt,
  TrendingUp,
  AttachMoney,
} from '@mui/icons-material';
import axios from 'axios';
import { useAuth } from '../contexts/AuthContext';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [salesData, setSalesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [summaryRes, salesRes] = await Promise.all([
        axios.get('/api/dashboard/stats'),
        axios.get('/api/dashboard/sales-performance'),
      ]);
      setSummary(summaryRes.data);
      setSalesData(salesRes.data);
    } catch (err) {
      console.error('Error fetching dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const statCards = [
    {
      title: 'Total Clients',
      value: summary?.totalClients || 0,
      icon: <People sx={{ fontSize: 40 }} />,
      color: '#1976d2',
    },
    {
      title: 'Active Properties',
      value: summary?.activeProperties || 0,
      icon: <Home sx={{ fontSize: 40 }} />,
      color: '#2e7d32',
    },
    {
      title: 'Active Deals',
      value: summary?.activePipelines || 0,
      icon: <Timeline sx={{ fontSize: 40 }} />,
      color: '#ed6c02',
    },
    {
      title: 'Pending Payments',
      value: summary?.pendingPayments || 0,
      icon: <Receipt sx={{ fontSize: 40 }} />,
      color: '#d32f2f',
    },
  ];

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

  if (loading) {
    return <LinearProgress />;
  }

  return (
    <Box>
      <Typography variant="h4" gutterBottom>
        Welcome back, {user?.fullname}
      </Typography>
      <Typography variant="body1" color="textSecondary" paragraph>
        Here's what's happening with your real estate sales today.
      </Typography>

      <Grid container spacing={3}>
        {statCards.map((stat, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card>
              <CardContent>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography color="textSecondary" gutterBottom variant="subtitle2">
                      {stat.title}
                    </Typography>
                    <Typography variant="h4" component="div">
                      {stat.value}
                    </Typography>
                  </Box>
                  <Box sx={{ color: stat.color }}>{stat.icon}</Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12} md={8}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Sales Performance
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={salesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="_id" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="totalDeals" fill="#1976d2" name="Total Deals" />
                <Bar dataKey="closedDeals" fill="#2e7d32" name="Closed Deals" />
              </BarChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>

        <Grid item xs={12} md={4}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Pipeline Distribution
            </Typography>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={summary?.stageCounts ? Object.entries(summary.stageCounts).map(([name, value]) => ({ name, value })) : []}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {summary?.stageCounts && Object.entries(summary.stageCounts).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </Paper>
        </Grid>
      </Grid>

      <Grid container spacing={3} sx={{ mt: 2 }}>
        <Grid item xs={12}>
          <Paper sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Recent Activities
            </Typography>
            {summary?.recentActivities?.map((activity, index) => (
              <Box key={index} sx={{ mb: 2, pb: 2, borderBottom: index < summary.recentActivities.length - 1 ? 1 : 0, borderColor: 'divider' }}>
                <Typography variant="subtitle2">
                  {activity.clientId?.firstName} {activity.clientId?.lastName}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  {activity.propertyId?.title} - Stage: {activity.currentStage}
                </Typography>
                <Typography variant="caption" color="textSecondary">
                  Updated: {new Date(activity.updatedAt).toLocaleDateString()}
                </Typography>
              </Box>
            ))}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
