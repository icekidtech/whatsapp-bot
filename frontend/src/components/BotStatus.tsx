import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Heading,
  VStack,
  HStack,
  Text,
  Badge,
  Button,
  Alert,
  AlertIcon,
  AlertTitle,
  AlertDescription,
  Card,
  CardBody,
  Grid,
  GridItem,
  Spinner,
  useToast,
  Code,
  Divider
} from '@chakra-ui/react';
import { FiRefreshCw, FiPlay, FiPause, FiWifi, FiWifiOff } from 'react-icons/fi';
import QRCode from 'react-qr-code';

interface BotStatus {
  isConnected: boolean;
  phoneNumber: string | null;
  qrCode: string | null;
  lastSeen: string | null;
  features: Record<string, boolean>;
}

export default function BotStatus() {
  const [status, setStatus] = useState<BotStatus>({
    isConnected: false,
    phoneNumber: null,
    qrCode: null,
    lastSeen: null,
    features: {}
  });
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const fetchBotStatus = async () => {
    try {
      const response = await fetch('/api/config/status');
      const data = await response.json();
      setStatus(data);
    } catch (error) {
      console.error('Failed to fetch bot status:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch bot status',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleRestart = async () => {
    try {
      setLoading(true);
      await fetch('/api/config/restart', { method: 'POST' });
      toast({
        title: 'Success',
        description: 'Bot restart initiated',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });
      setTimeout(fetchBotStatus, 3000);
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to restart bot',
        status: 'error',
        duration: 3000,
        isClosable: true,
      });
    }
  };

  useEffect(() => {
    fetchBotStatus();
    const interval = setInterval(fetchBotStatus, 10000); // Refresh every 10 seconds
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <Container maxW="6xl" centerContent>
        <Spinner size="xl" />
        <Text mt={4}>Loading bot status...</Text>
      </Container>
    );
  }

  return (
    <Container maxW="6xl">
      <VStack spacing={6} align="stretch">
        <HStack justify="space-between">
          <Heading size="lg">Bot Status</Heading>
          <HStack>
            <Button
              leftIcon={<FiRefreshCw />}
              onClick={fetchBotStatus}
              variant="outline"
              size="sm"
            >
              Refresh
            </Button>
            <Button
              leftIcon={status.isConnected ? <FiPause /> : <FiPlay />}
              onClick={handleRestart}
              colorScheme={status.isConnected ? 'red' : 'green'}
              size="sm"
            >
              {status.isConnected ? 'Restart' : 'Start'} Bot
            </Button>
          </HStack>
        </HStack>

        <Grid templateColumns="repeat(auto-fit, minmax(300px, 1fr))" gap={6}>
          {/* Connection Status */}
          <GridItem>
            <Card>
              <CardBody>
                <VStack align="start" spacing={3}>
                  <HStack>
                    {status.isConnected ? <FiWifi color="green" /> : <FiWifiOff color="red" />}
                    <Heading size="md">Connection Status</Heading>
                  </HStack>
                  <Badge 
                    colorScheme={status.isConnected ? 'green' : 'red'}
                    size="lg"
                    px={3}
                    py={1}
                  >
                    {status.isConnected ? 'Connected' : 'Disconnected'}
                  </Badge>
                  {status.phoneNumber && (
                    <Text>
                      <strong>Phone:</strong> {status.phoneNumber}
                    </Text>
                  )}
                  {status.lastSeen && (
                    <Text fontSize="sm" color="gray.600">
                      Last seen: {new Date(status.lastSeen).toLocaleString()}
                    </Text>
                  )}
                </VStack>
              </CardBody>
            </Card>
          </GridItem>

          {/* QR Code */}
          {status.qrCode && (
            <GridItem>
              <Card>
                <CardBody>
                  <VStack spacing={4}>
                    <Heading size="md">Scan QR Code</Heading>
                    <Alert status="info">
                      <AlertIcon />
                      <Box>
                        <AlertTitle>WhatsApp Authentication Required</AlertTitle>
                        <AlertDescription>
                          Scan this QR code with your WhatsApp mobile app to connect the bot.
                        </AlertDescription>
                      </Box>
                    </Alert>
                    <Box p={4} bg="white" borderRadius="md">
                      <QRCode 
                        value={status.qrCode} 
                        size={200}
                        style={{ height: "auto", maxWidth: "100%", width: "100%" }}
                      />
                    </Box>
                    <Text fontSize="sm" color="gray.600" textAlign="center">
                      Open WhatsApp → Settings → Linked Devices → Link a Device
                    </Text>
                  </VStack>
                </CardBody>
              </Card>
            </GridItem>
          )}
        </Grid>

        {/* Setup Instructions */}
        {!status.isConnected && (
          <Card>
            <CardBody>
              <VStack align="start" spacing={4}>
                <Heading size="md">How to Connect Your WhatsApp</Heading>
                <Text>Follow these steps to connect your WhatsApp account to the bot:</Text>
                
                <VStack align="start" spacing={2} pl={4}>
                  <Text><strong>1.</strong> Make sure the bot is running (check terminal output)</Text>
                  <Text><strong>2.</strong> A QR code will appear above when the bot starts</Text>
                  <Text><strong>3.</strong> Open WhatsApp on your phone</Text>
                  <Text><strong>4.</strong> Go to Settings (⚙️) → Linked Devices</Text>
                  <Text><strong>5.</strong> Tap "Link a Device"</Text>
                  <Text><strong>6.</strong> Scan the QR code displayed above</Text>
                  <Text><strong>7.</strong> Your WhatsApp will be connected to the bot!</Text>
                </VStack>

                <Divider />

                <Alert status="warning">
                  <AlertIcon />
                  <Box>
                    <AlertTitle>Important Notes:</AlertTitle>
                    <AlertDescription>
                      • Use a secondary WhatsApp number for the bot to avoid potential issues<br/>
                      • The bot will have access to all your messages and groups<br/>
                      • Keep the bot running to maintain the connection
                    </AlertDescription>
                  </Box>
                </Alert>
              </VStack>
            </CardBody>
          </Card>
        )}

        {/* Active Features */}
        <Card>
          <CardBody>
            <VStack align="start" spacing={4}>
              <Heading size="md">Active Features</Heading>
              <Grid templateColumns="repeat(auto-fill, minmax(200px, 1fr))" gap={3}>
                {Object.entries(status.features).map(([feature, enabled]) => (
                  <Badge
                    key={feature}
                    colorScheme={enabled ? 'green' : 'gray'}
                    variant={enabled ? 'solid' : 'outline'}
                    p={2}
                  >
                    {feature.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                  </Badge>
                ))}
              </Grid>
            </VStack>
          </CardBody>
        </Card>
      </VStack>
    </Container>
  );
}