import React, { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Stat,
  StatLabel,
  StatNumber,
  StatHelpText,
  StatArrow,
  SimpleGrid,
  Card,
  Button,
  Icon,
  useToast,
} from '@chakra-ui/react';
import { FaRobot, FaChartLine, FaCog, FaHistory } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';

interface BotStatus {
  isRunning: boolean;
  uptime: number;
  lastActivity: Date;
  features: Record<string, boolean>;
}

const Dashboard: React.FC = () => {
  const [botStatus, setBotStatus] = useState<BotStatus | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const toast = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchBotStatus();
    const interval = setInterval(fetchBotStatus, 30000); // Update every 30 seconds
    return () => clearInterval(interval);
  }, []);

  const fetchBotStatus = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/config/status');
      const data = await response.json();

      if (data.success) {
        setBotStatus(data.data);
      }
    } catch (error) {
      console.error('Error fetching bot status:', error);
      toast({
        title: 'Connection Error',
        description: 'Unable to connect to bot backend',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const formatUptime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
  };

  const enabledFeaturesCount = botStatus ? Object.values(botStatus.features).filter(Boolean).length : 0;
  const totalFeatures = botStatus ? Object.keys(botStatus.features).length : 0;

  return (
    <Box w="full" maxW="1200px">
      <VStack spacing={6} align="stretch">
        {/* Header */}
        <HStack justify="space-between" align="center">
          <Box>
            <Text fontSize="2xl" fontWeight="bold" mb={2}>
              Bot Dashboard
            </Text>
            <Text color="gray.400">
              Monitor and control your WhatsApp bot
            </Text>
          </Box>
          <HStack spacing={4}>
            <Button
              leftIcon={<Icon as={FaCog} />}
              variant="neon"
              onClick={() => navigate('/features')}
            >
              Manage Features
            </Button>
            <Button
              leftIcon={<Icon as={FaHistory} />}
              variant="glass"
              onClick={() => navigate('/logs')}
            >
              View Logs
            </Button>
          </HStack>
        </HStack>

        {/* Stats Grid */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 4 }} spacing={6}>
          <Card>
            <Stat>
              <StatLabel>Bot Status</StatLabel>
              <StatNumber>
                <HStack>
                  <Icon
                    as={FaRobot}
                    color={botStatus?.isRunning ? 'neon.green' : 'red.400'}
                  />
                  <Text>{botStatus?.isRunning ? 'Running' : 'Stopped'}</Text>
                </HStack>
              </StatNumber>
              <StatHelpText>
                {botStatus?.isRunning ? 'Active and operational' : 'Bot is not running'}
              </StatHelpText>
            </Stat>
          </Card>

          <Card>
            <Stat>
              <StatLabel>Uptime</StatLabel>
              <StatNumber>
                {botStatus ? formatUptime(botStatus.uptime) : 'N/A'}
              </StatNumber>
              <StatHelpText>
                <StatArrow type="increase" />
                Since last restart
              </StatHelpText>
            </Stat>
          </Card>

          <Card>
            <Stat>
              <StatLabel>Active Features</StatLabel>
              <StatNumber>{enabledFeaturesCount}/{totalFeatures}</StatNumber>
              <StatHelpText>
                Features currently enabled
              </StatHelpText>
            </Stat>
          </Card>

          <Card>
            <Stat>
              <StatLabel>Last Activity</StatLabel>
              <StatNumber>
                {botStatus?.lastActivity
                  ? new Date(botStatus.lastActivity).toLocaleTimeString()
                  : 'N/A'
                }
              </StatNumber>
              <StatHelpText>
                Most recent bot activity
              </StatHelpText>
            </Stat>
          </Card>
        </SimpleGrid>

        {/* Quick Actions */}
        <Card>
          <VStack spacing={4} align="stretch">
            <Text fontSize="xl" fontWeight="bold">
              Quick Actions
            </Text>
            <HStack spacing={4} wrap="wrap">
              <Button variant="neon" size="sm">
                Restart Bot
              </Button>
              <Button variant="glass" size="sm">
                Clear Logs
              </Button>
              <Button variant="glass" size="sm">
                Export Data
              </Button>
              <Button variant="glass" size="sm">
                System Health
              </Button>
            </HStack>
          </VStack>
        </Card>

        {/* Feature Status */}
        {botStatus && (
          <Card>
            <VStack spacing={4} align="stretch">
              <Text fontSize="xl" fontWeight="bold">
                Feature Status
              </Text>
              <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={4}>
                {Object.entries(botStatus.features).map(([feature, enabled]) => (
                  <HStack key={feature} justify="space-between">
                    <Text>{feature.replace(/_/g, ' ')}</Text>
                    <Box
                      w={3}
                      h={3}
                      borderRadius="full"
                      bg={enabled ? 'neon.cyan' : 'gray.500'}
                    />
                  </HStack>
                ))}
              </SimpleGrid>
            </VStack>
          </Card>
        )}
      </VStack>
    </Box>
  );
};

export default Dashboard;
