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
  Badge,
  Button,
  Switch,
  useToast,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Spinner,
  Progress,
  Icon
} from '@chakra-ui/react';
import { 
  FiActivity, 
  FiUsers, 
  FiMessageSquare, 
  FiSettings,
  FiPlay,
  FiRefreshCw,
  FiCheckCircle,
  FiXCircle
} from 'react-icons/fi';

interface DashboardData {
  botStatus: {
    isRunning: boolean;
    isConnected: boolean;
    phoneNumber: string | null;
    uptime: number;
    lastActivity: string;
  };
  stats: {
    totalMessages: number;
    activeUsers: number;
    activeFeatures: number;
    responseTime: number;
  };
  features: Record<string, boolean>;
  recentActivity: Array<{
    id: string;
    message: string;
    timestamp: string;
    type: 'info' | 'success' | 'warning' | 'error';
  }>;
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const fetchDashboardData = async () => {
    try {
      const [statusRes, analyticsRes] = await Promise.all([
        fetch('/api/config/status'),
        fetch('/api/analytics')
      ]);

      const status = await statusRes.json();
      const analytics = await analyticsRes.json();

      setData({
        botStatus: {
          isRunning: status.isConnected,
          isConnected: status.isConnected,
          phoneNumber: status.phoneNumber,
          uptime: status.uptime || 0,
          lastActivity: status.lastSeen || new Date().toISOString()
        },
        stats: {
          totalMessages: analytics.totalMessages || 0,
          activeUsers: analytics.totalUsers || 0,
          activeFeatures: Object.values(status.features || {}).filter(Boolean).length,
          responseTime: analytics.responseTime || 0
        },
        features: status.features || {},
        recentActivity: [
          {
            id: '1',
            message: 'Bot connected to WhatsApp successfully',
            timestamp: new Date().toISOString(),
            type: 'success'
          },
          {
            id: '2',
            message: 'Auto-reply feature activated',
            timestamp: new Date(Date.now() - 300000).toISOString(),
            type: 'info'
          }
        ]
      });
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load dashboard data',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const toggleFeature = async (feature: string, enabled: boolean) => {
    try {
      const response = await fetch('/api/config/toggle-feature', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ feature, enabled }),
      });

      if (response.ok) {
        setData(prev => prev ? {
          ...prev,
          features: { ...prev.features, [feature]: enabled }
        } : null);
        
        toast({
          title: 'Success',
          description: `${feature} ${enabled ? 'enabled' : 'disabled'}`,
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to toggle feature',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  const formatUptime = (uptime: number) => {
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <Container maxW="7xl" centerContent py={10}>
        <Spinner size="xl" />
        <Text mt={4}>Loading dashboard...</Text>
      </Container>
    );
  }

  if (!data) {
    return (
      <Container maxW="7xl" centerContent py={10}>
        <Text>Failed to load dashboard data</Text>
      </Container>
    );
  }

  return (
    <Container maxW="7xl">
      <VStack spacing={8} align="stretch">
        {/* Header */}
        <HStack justify="space-between" align="center">
          <Box>
            <Heading size="xl">Dashboard</Heading>
            <Text color="gray.600" mt={2}>
              Monitor and control your WhatsApp bot
            </Text>
          </Box>
          <Button
            leftIcon={<FiRefreshCw />}
            onClick={fetchDashboardData}
            variant="outline"
          >
            Refresh
          </Button>
        </HStack>

        {/* Status Alert */}
        {data.botStatus.isConnected ? (
          <Alert status="success" borderRadius="md">
            <AlertIcon />
            <Box>
              <AlertTitle>Bot is Online!</AlertTitle>
              <AlertDescription>
                Connected as {data.botStatus.phoneNumber} • Uptime: {formatUptime(data.botStatus.uptime)}
              </AlertDescription>
            </Box>
          </Alert>
        ) : (
          <Alert status="error" borderRadius="md">
            <AlertIcon />
            <Box>
              <AlertTitle>Bot is Offline</AlertTitle>
              <AlertDescription>
                Please check the bot service or scan QR code to connect WhatsApp.
              </AlertDescription>
            </Box>
          </Alert>
        )}

        {/* Key Stats */}
        <Grid templateColumns="repeat(auto-fit, minmax(200px, 1fr))" gap={6}>
          <Card>
            <CardBody>
              <Stat>
                <StatLabel display="flex" alignItems="center" gap={2}>
                  <Icon as={FiMessageSquare} />
                  Total Messages
                </StatLabel>
                <StatNumber>{data.stats.totalMessages.toLocaleString()}</StatNumber>
                <StatHelpText>Since last restart</StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <Stat>
                <StatLabel display="flex" alignItems="center" gap={2}>
                  <Icon as={FiUsers} />
                  Active Users
                </StatLabel>
                <StatNumber>{data.stats.activeUsers}</StatNumber>
                <StatHelpText>Unique contacts</StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <Stat>
                <StatLabel display="flex" alignItems="center" gap={2}>
                  <Icon as={FiSettings} />
                  Active Features
                </StatLabel>
                <StatNumber>{data.stats.activeFeatures}/10</StatNumber>
                <StatHelpText>
                  <Progress 
                    value={(data.stats.activeFeatures / 10) * 100} 
                    size="sm" 
                    colorScheme="blue" 
                    mt={1}
                  />
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <Stat>
                <StatLabel display="flex" alignItems="center" gap={2}>
                  <Icon as={FiActivity} />
                  Response Time
                </StatLabel>
                <StatNumber>{data.stats.responseTime.toFixed(2)}s</StatNumber>
                <StatHelpText>
                  <Badge colorScheme={data.stats.responseTime < 2 ? 'green' : 'orange'}>
                    {data.stats.responseTime < 2 ? 'Excellent' : 'Good'}
                  </Badge>
                </StatHelpText>
              </Stat>
            </CardBody>
          </Card>
        </Grid>

        {/* Feature Controls */}
        <Grid templateColumns="repeat(auto-fit, minmax(400px, 1fr))" gap={6}>
          <Card>
            <CardBody>
              <VStack align="stretch" spacing={4}>
                <Text fontSize="lg" fontWeight="bold">Quick Feature Controls</Text>
                
                {Object.entries(data.features).slice(0, 6).map(([feature, enabled]) => (
                  <HStack key={feature} justify="space-between">
                    <Box>
                      <Text fontWeight="medium">
                        {feature.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                      </Text>
                    </Box>
                    <Switch
                      isChecked={enabled}
                      onChange={(e) => toggleFeature(feature, e.target.checked)}
                      colorScheme="blue"
                    />
                  </HStack>
                ))}

                <Button variant="outline" size="sm" as="a" href="/settings">
                  View All Settings
                </Button>
              </VStack>
            </CardBody>
          </Card>

          <Card>
            <CardBody>
              <VStack align="stretch" spacing={4}>
                <Text fontSize="lg" fontWeight="bold">Recent Activity</Text>
                
                {data.recentActivity.map((activity) => (
                  <HStack key={activity.id} align="start" spacing={3}>
                    <Icon 
                      as={activity.type === 'success' ? FiCheckCircle : 
                          activity.type === 'error' ? FiXCircle : FiActivity}
                      color={activity.type === 'success' ? 'green.500' : 
                             activity.type === 'error' ? 'red.500' : 'blue.500'}
                      mt={1}
                    />
                    <Box flex={1}>
                      <Text fontSize="sm">{activity.message}</Text>
                      <Text fontSize="xs" color="gray.500">
                        {new Date(activity.timestamp).toLocaleString()}
                      </Text>
                    </Box>
                  </HStack>
                ))}

                <Button variant="outline" size="sm" as="a" href="/logs">
                  View All Logs
                </Button>
              </VStack>
            </CardBody>
          </Card>
        </Grid>

        {/* Command List Card */}
        <Card>
          <CardBody>
            <VStack align="stretch" spacing={4}>
              <Text fontSize="lg" fontWeight="bold">Bot Commands</Text>
              <Alert status="info" borderRadius="md">
                <AlertIcon />
                <Box>
                  <AlertTitle>How to Use Commands</AlertTitle>
                  <AlertDescription>
                    Send these commands directly to your bot's WhatsApp number or in any group where the bot is present.
                  </AlertDescription>
                </Box>
              </Alert>

              <Grid templateColumns="repeat(auto-fit, minmax(300px, 1fr))" gap={4}>
                <Box>
                  <Text fontWeight="semibold" mb={2}>Basic Commands:</Text>
                  <VStack align="start" spacing={1}>
                    <Text><code>!help</code> - Show all available commands</Text>
                    <Text><code>!status</code> - Show bot status</Text>
                    <Text><code>!ping</code> - Check bot response</Text>
                    <Text><code>!info</code> - Get bot information</Text>
                  </VStack>
                </Box>

                <Box>
                  <Text fontWeight="semibold" mb={2}>Group Commands:</Text>
                  <VStack align="start" spacing={1}>
                    <Text><code>!mute @user</code> - Mute a user (admins only)</Text>
                    <Text><code>!unmute @user</code> - Unmute a user (admins only)</Text>
                    <Text><code>!kick @user</code> - Remove a user (admins only)</Text>
                    <Text><code>!rules</code> - Show group rules</Text>
                  </VStack>
                </Box>

                <Box>
                  <Text fontWeight="semibold" mb={2}>Fun Commands:</Text>
                  <VStack align="start" spacing={1}>
                    <Text><code>!quote</code> - Get a random quote</Text>
                    <Text><code>!joke</code> - Get a random joke</Text>
                    <Text><code>!weather [city]</code> - Get weather info</Text>
                    <Text><code>!translate [text]</code> - Translate text</Text>
                  </VStack>
                </Box>
              </Grid>
            </VStack>
          </CardBody>
        </Card>
      </VStack>
    </Container>
  );
}
