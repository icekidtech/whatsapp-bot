import React, { useState, useEffect } from 'react';
import {
  Box,
  Container,
  Heading,
  VStack,
  HStack,
  Text,
  Switch,
  Button,
  Card,
  CardBody,
  FormControl,
  FormLabel,
  Input,
  Select,
  Textarea,
  useToast,
  Divider,
  Badge,
  Alert,
  AlertIcon,
  Spinner
} from '@chakra-ui/react';
import { FiSave, FiRefreshCw, FiSettings } from 'react-icons/fi';

interface SettingsData {
  botName: string;
  prefix: string;
  autoReply: boolean;
  welcomeMessage: boolean;
  goodbyeMessage: boolean;
  moderation: boolean;
  scamDetection: boolean;
  autoViewStatus: boolean;
  downloadStatus: boolean;
  saveViewOnce: boolean;
  stickerConversion: boolean;
  messageRateLimit: number;
  statusCheckInterval: number;
}

export default function Settings() {
  const [settings, setSettings] = useState<SettingsData>({
    botName: 'WhatsApp Bot',
    prefix: '!',
    autoReply: true,
    welcomeMessage: true,
    goodbyeMessage: true,
    moderation: true,
    scamDetection: true,
    autoViewStatus: false,
    downloadStatus: false,
    saveViewOnce: false,
    stickerConversion: false,
    messageRateLimit: 10,
    statusCheckInterval: 15
  });
  const [loading, setLoading] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);
  const toast = useToast();

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/config/settings');
      if (response.ok) {
        const data = await response.json();
        setSettings(data);
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/config/settings', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(settings),
      });

      if (response.ok) {
        toast({
          title: 'Success',
          description: 'Settings saved successfully',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
        setHasChanges(false);
      } else {
        throw new Error('Failed to save settings');
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to save settings',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (field: keyof SettingsData, value: any) => {
    setSettings(prev => ({
      ...prev,
      [field]: value
    }));
    setHasChanges(true);
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  if (loading) {
    return (
      <Container maxW="4xl" centerContent>
        <Spinner size="xl" />
        <Text mt={4}>Loading settings...</Text>
      </Container>
    );
  }

  return (
    <Container maxW="4xl">
      <VStack spacing={6} align="stretch">
        <HStack justify="space-between">
          <Box>
            <Heading size="lg" display="flex" alignItems="center" gap={3}>
              <FiSettings />
              Bot Settings
            </Heading>
            <Text color="gray.600" mt={2}>
              Configure your WhatsApp bot behavior and features
            </Text>
          </Box>
          <HStack>
            <Button
              leftIcon={<FiRefreshCw />}
              onClick={fetchSettings}
              variant="outline"
              size="sm"
            >
              Reset
            </Button>
            {hasChanges && (
              <Button
                leftIcon={<FiSave />}
                onClick={handleSave}
                colorScheme="blue"
                size="sm"
              >
                Save Changes
              </Button>
            )}
          </HStack>
        </HStack>

        {hasChanges && (
          <Alert status="info">
            <AlertIcon />
            You have unsaved changes. Click "Save Changes" to apply them.
          </Alert>
        )}

        {/* Basic Settings */}
        <Card>
          <CardBody>
            <VStack spacing={4} align="stretch">
              <Text fontSize="lg" fontWeight="bold">Basic Configuration</Text>
              
              <FormControl>
                <FormLabel>Bot Name</FormLabel>
                <Input
                  value={settings.botName}
                  onChange={(e) => handleChange('botName', e.target.value)}
                  placeholder="Enter bot name"
                />
              </FormControl>

              <FormControl>
                <FormLabel>Command Prefix</FormLabel>
                <Input
                  value={settings.prefix}
                  onChange={(e) => handleChange('prefix', e.target.value)}
                  placeholder="Enter command prefix (e.g., !)"
                  maxLength={5}
                />
              </FormControl>
            </VStack>
          </CardBody>
        </Card>

        {/* Feature Toggles */}
        <Card>
          <CardBody>
            <VStack spacing={4} align="stretch">
              <Text fontSize="lg" fontWeight="bold">Feature Settings</Text>
              
              <VStack spacing={3} align="stretch">
                <HStack justify="space-between">
                  <Box>
                    <Text fontWeight="medium">Auto Reply</Text>
                    <Text fontSize="sm" color="gray.600">Automatically respond to messages</Text>
                  </Box>
                  <Switch
                    isChecked={settings.autoReply}
                    onChange={(e) => handleChange('autoReply', e.target.checked)}
                    colorScheme="blue"
                  />
                </HStack>

                <Divider />

                <HStack justify="space-between">
                  <Box>
                    <Text fontWeight="medium">Welcome Message</Text>
                    <Text fontSize="sm" color="gray.600">Send welcome message to new group members</Text>
                  </Box>
                  <Switch
                    isChecked={settings.welcomeMessage}
                    onChange={(e) => handleChange('welcomeMessage', e.target.checked)}
                    colorScheme="blue"
                  />
                </HStack>

                <Divider />

                <HStack justify="space-between">
                  <Box>
                    <Text fontWeight="medium">Goodbye Message</Text>
                    <Text fontSize="sm" color="gray.600">Send goodbye message when members leave</Text>
                  </Box>
                  <Switch
                    isChecked={settings.goodbyeMessage}
                    onChange={(e) => handleChange('goodbyeMessage', e.target.checked)}
                    colorScheme="blue"
                  />
                </HStack>

                <Divider />

                <HStack justify="space-between">
                  <Box>
                    <Text fontWeight="medium">Moderation</Text>
                    <Text fontSize="sm" color="gray.600">Enable message moderation features</Text>
                  </Box>
                  <Switch
                    isChecked={settings.moderation}
                    onChange={(e) => handleChange('moderation', e.target.checked)}
                    colorScheme="blue"
                  />
                </HStack>

                <Divider />

                <HStack justify="space-between">
                  <Box>
                    <Text fontWeight="medium">Scam Detection</Text>
                    <Text fontSize="sm" color="gray.600">Detect and flag potential scam messages</Text>
                  </Box>
                  <Switch
                    isChecked={settings.scamDetection}
                    onChange={(e) => handleChange('scamDetection', e.target.checked)}
                    colorScheme="blue"
                  />
                </HStack>
              </VStack>
            </VStack>
          </CardBody>
        </Card>

        {/* Advanced Settings */}
        <Card>
          <CardBody>
            <VStack spacing={4} align="stretch">
              <HStack justify="space-between" align="center">
                <Text fontSize="lg" fontWeight="bold">Advanced Settings</Text>
                <Badge colorScheme="orange" variant="subtle">Use with caution</Badge>
              </HStack>
              
              <VStack spacing={3} align="stretch">
                <HStack justify="space-between">
                  <Box>
                    <Text fontWeight="medium">Auto View Status</Text>
                    <Text fontSize="sm" color="gray.600">Automatically view WhatsApp statuses</Text>
                  </Box>
                  <Switch
                    isChecked={settings.autoViewStatus}
                    onChange={(e) => handleChange('autoViewStatus', e.target.checked)}
                    colorScheme="orange"
                  />
                </HStack>

                <Divider />

                <HStack justify="space-between">
                  <Box>
                    <Text fontWeight="medium">Download Status</Text>
                    <Text fontSize="sm" color="gray.600">Download and save status media</Text>
                  </Box>
                  <Switch
                    isChecked={settings.downloadStatus}
                    onChange={(e) => handleChange('downloadStatus', e.target.checked)}
                    colorScheme="orange"
                  />
                </HStack>

                <Divider />

                <FormControl>
                  <FormLabel>Message Rate Limit</FormLabel>
                  <Select
                    value={settings.messageRateLimit}
                    onChange={(e) => handleChange('messageRateLimit', parseInt(e.target.value))}
                  >
                    <option value={5}>5 messages/minute</option>
                    <option value={10}>10 messages/minute</option>
                    <option value={20}>20 messages/minute</option>
                    <option value={50}>50 messages/minute</option>
                  </Select>
                </FormControl>

                <FormControl>
                  <FormLabel>Status Check Interval (seconds)</FormLabel>
                  <Select
                    value={settings.statusCheckInterval}
                    onChange={(e) => handleChange('statusCheckInterval', parseInt(e.target.value))}
                  >
                    <option value={10}>10 seconds</option>
                    <option value={15}>15 seconds</option>
                    <option value={30}>30 seconds</option>
                    <option value={60}>1 minute</option>
                  </Select>
                </FormControl>
              </VStack>
            </VStack>
          </CardBody>
        </Card>
      </VStack>
    </Container>
  );
}