import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Heading,
  VStack,
  HStack,
  Text,
  Card,
  CardBody,
  Grid,
  GridItem,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  StatArrow,
  Badge,
  Button,
  Select,
  Spinner,
  useToast
} from '@chakra-ui/react';
import { 
  FiMessageSquare, 
  FiUsers, 
  FiTrendingUp, 
  FiActivity,
  FiDownload,
  FiRefreshCw
} from 'react-icons/fi';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface AnalyticsData {
  totalMessages: number;
  totalUsers: number;
  groupChats: number;
  privateChats: number;
  messageTypes: {
    text: number;
    image: number;
    video: number;
    audio: number;
    document: number;
  };
  dailyActivity: Array<{
    date: string;
    messages: number;
    users: number;
  }>;
  topCommands: Array<{
    command: string;
    count: number;
  }>;
  responseTime: number;
  uptime: number;
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function Analytics() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [timeRange, setTimeRange] = useState('7d');
  const toast = useToast();

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      const response = await fetch(`/api/analytics?range=${timeRange}`);
      if (response.ok) {
        const data = await response.json();
        setAnalytics(data);
      } else {
        // Mock data for demo purposes
        setAnalytics({
          totalMessages: 1254,
          totalUsers: 89,
          groupChats: 12,
          privateChats: 34,
          messageTypes: {
            text: 890,
            image: 234,
            video: 89,
            audio: 23,
            document: 18
          },
          dailyActivity: [
            { date: '2024-01-01', messages: 45, users: 12 },
            { date: '2024-01-02', messages: 67, users: 18 },
            { date: '2024-01-03', messages: 89, users: 25 },
            { date: '2024-01-04', messages: 123, users: 34 },
            { date: '2024-01-05', messages: 156, users: 28 },
            { date: '2024-01-06', messages: 134, users: 31 },
            { date: '2024-01-07', messages: 178, users: 42 }
          ],
          topCommands: [
            { command: '!help', count: 234 },
            { command: '!status', count: 156 },
            { command: '!info', count: 89 },
            { command: '!mute', count: 67 },
            { command: '!unmute', count: 45 }
          ],
          responseTime: 1.2,
          uptime: 99.8
        });
      }
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
      toast({
        title: 'Error',
        description: 'Failed to load analytics data',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const exportData = async () => {
    try {
      const response = await fetch('/api/analytics/export');
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `analytics-${timeRange}-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      
      toast({
        title: 'Success',
        description: 'Analytics data exported successfully',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to export data',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  if (loading) {
    return (
      <Container maxW="7xl" centerContent>
        <Spinner size="xl" />
        <Text mt={4}>Loading analytics...</Text>
      </Container>
    );
  }

  if (!analytics) {
    return (
      <Container maxW="7xl" centerContent>
        <Text>No analytics data available</Text>
      </Container>
    );
  }

  const messageTypeData = Object.entries(analytics.messageTypes).map(([type, count]) => ({
    name: type.charAt(0).toUpperCase() + type.slice(1),
    value: count
  }));

  return (
    <Container maxW="7xl">
      <VStack spacing={6} align="stretch">
        {/* Header */}
        <HStack justify="space-between">
          <Box>
            <Heading size="lg" display="flex" alignItems="center" gap={3}>
              <FiTrendingUp />
              Analytics Dashboard
            </Heading>
            <Text color="gray.600" mt={2}>
              Monitor your bot's performance and usage statistics
            </Text>
          </Box>
          <HStack>
            <Select
              value={timeRange}
              onChange={(e) => setTimeRange(e.target.value)}
              width="150px"
            >
              <option value="1d">Last 24h</option>
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 90 days</option>
            </Select>
            <Button
              leftIcon={<FiRefreshCw />}
              onClick={fetchAnalytics}
              variant="outline"
              size="sm"
            >
              Refresh
            </Button>
            <Button
              leftIcon={<FiDownload />}
              onClick={exportData}
              colorScheme="blue"
              size="sm"
            >
              Export
            </Button>
          </HStack>
        </HStack>

        {/* Key Metrics */}
        <Grid templateColumns="repeat(auto-fit, minmax(200px, 1fr))" gap={6}>
          <Card>
            <CardBody>
              <Stat>
                <StatLabel display="flex" alignItems="center" gap={2}>
                  <FiMessageSquare />
                  Total Messages
                </StatLabel>
                <StatNumber>{analytics.totalMessages.toLocaleString()}</StatNumber>
                <StatHelpText>
                  <StatArrow type="increase" />
                  12.5% from last period
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <Stat>
                <StatLabel display="flex" alignItems="center" gap={2}>
                  <FiUsers />
                  Active Users
                </StatLabel>
                <StatNumber>{analytics.totalUsers}</StatNumber>
                <StatHelpText>
                  <StatArrow type="increase" />
                  8.3% from last period
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <Stat>
                <StatLabel>Response Time</StatLabel>
                <StatNumber>{analytics.responseTime}s</StatNumber>
                <StatHelpText>
                  <StatArrow type="decrease" />
                  5.2% faster
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <Stat>
                <StatLabel display="flex" alignItems="center" gap={2}>
                  <FiActivity />
                  Uptime
                </StatLabel>
                <StatNumber>{analytics.uptime}%</StatNumber>
                <StatHelpText>
                  <Badge colorScheme="green" size="sm">Excellent</Badge>
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </Grid>

        {/* Charts Row 1 */}
        <Grid templateColumns="repeat(auto-fit, minmax(400px, 1fr))" gap={6}>
          {/* Daily Activity Chart */}
          <Card>
            <CardBody>
              <Text fontSize="lg" fontWeight="bold" mb={4}>Daily Activity</Text>
              <Box height="300px">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={analytics.dailyActivity}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis 
                      dataKey="date" 
                      tickFormatter={(date) => new Date(date).toLocaleDateString()}
                    />
                    <YAxis />
                    <Tooltip 
                      labelFormatter={(date) => new Date(date).toLocaleDateString()}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="messages" 
                      stroke="#8884d8" 
                      name="Messages"
                    />
                    <Line 
                      type="monotone" 
                      dataKey="users" 
                      stroke="#82ca9d" 
                      name="Active Users"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardBody>
          </Card>

          {/* Message Types Pie Chart */}
          <Card>
            <CardBody>
              <Text fontSize="lg" fontWeight="bold" mb={4}>Message Types</Text>
              <Box height="300px">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={messageTypeData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    >
                      {messageTypeData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardBody>
          </Card>
        </Grid>

        {/* Charts Row 2 */}
        <Grid templateColumns="repeat(auto-fit, minmax(400px, 1fr))" gap={6}>
          {/* Top Commands */}
          <Card>
            <CardBody>
              <Text fontSize="lg" fontWeight="bold" mb={4}>Most Used Commands</Text>
              <Box height="300px">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analytics.topCommands} layout="horizontal">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="command" type="category" width={60} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#8884d8" />
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            </CardBody>
          </Card>

          {/* Chat Statistics */}
          <Card>
            <CardBody>
              <Text fontSize="lg" fontWeight="bold" mb={4}>Chat Statistics</Text>
              <VStack spacing={4} align="stretch">
                <HStack justify="space-between">
                  <Text>Group Chats</Text>
                  <HStack>
                    <Text fontWeight="bold">{analytics.groupChats}</Text>
                    <Badge colorScheme="blue" variant="subtle">
                      {((analytics.groupChats / (analytics.groupChats + analytics.privateChats)) * 100).toFixed(1)}%
                    </Badge>
                  </HStack>
                </HStack>
                
                <HStack justify="space-between">
                  <Text>Private Chats</Text>
                  <HStack>
                    <Text fontWeight="bold">{analytics.privateChats}</Text>
                    <Badge colorScheme="green" variant="subtle">
                      {((analytics.privateChats / (analytics.groupChats + analytics.privateChats)) * 100).toFixed(1)}%
                    </Badge>
                  </HStack>
                </HStack>

                <Box pt={4}>
                  <Text fontSize="sm" color="gray.600" textAlign="center">
                    Total Active Chats: {analytics.groupChats + analytics.privateChats}
                  </Text>
                </Box>
              </VStack>
            </CardBody>
          </Card>
        </Grid>
      </VStack>
    </Container>
  );
}