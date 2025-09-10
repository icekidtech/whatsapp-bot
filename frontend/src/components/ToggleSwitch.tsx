import React, { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  HStack,
  Text,
  Switch,
  Card,
  Button,
  Icon,
  useToast,
  SimpleGrid,
  Badge,
  Spinner,
} from '@chakra-ui/react';
import { FaToggleOn, FaToggleOff, FaSave } from 'react-icons/fa';

interface Feature {
  name: string;
  description: string;
  enabled: boolean;
}

const ToggleSwitch: React.FC = () => {
  const [features, setFeatures] = useState<Feature[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [hasChanges, setHasChanges] = useState(false);
  const toast = useToast();

  useEffect(() => {
    fetchFeatures();
  }, []);

  const fetchFeatures = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/config/features');
      const data = await response.json();

      if (data.success) {
        // Get current status for each feature
        const statusResponse = await fetch('http://localhost:3001/api/config/status');
        const statusData = await statusResponse.json();

        if (statusData.success) {
          const featuresWithStatus = data.data.map((feature: any) => ({
            ...feature,
            enabled: statusData.data.features[feature.name] || false,
          }));
          setFeatures(featuresWithStatus);
        }
      }
    } catch (error) {
      console.error('Error fetching features:', error);
      toast({
        title: 'Error',
        description: 'Failed to load features',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggle = (featureName: string) => {
    setFeatures(prev =>
      prev.map(feature =>
        feature.name === featureName
          ? { ...feature, enabled: !feature.enabled }
          : feature
      )
    );
    setHasChanges(true);
  };

  const handleSaveChanges = async () => {
    try {
      const promises = features.map(feature =>
        fetch('http://localhost:3001/api/config/toggle-feature', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            feature: feature.name,
            enabled: feature.enabled,
          }),
        })
      );

      await Promise.all(promises);

      toast({
        title: 'Success',
        description: 'Feature settings updated successfully',
        status: 'success',
        duration: 3000,
        isClosable: true,
      });

      setHasChanges(false);
    } catch (error) {
      console.error('Error saving changes:', error);
      toast({
        title: 'Error',
        description: 'Failed to save changes',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  if (isLoading) {
    return (
      <Box textAlign="center" py={8}>
        <Spinner size="xl" color="neon.cyan" />
        <Text mt={4}>Loading features...</Text>
      </Box>
    );
  }

  return (
    <Box w="full" maxW="1000px">
      <VStack spacing={6} align="stretch">
        {/* Header */}
        <Box textAlign="center">
          <Text fontSize="3xl" fontWeight="bold" mb={2}>
            Feature Management
          </Text>
          <Text color="gray.400" fontSize="lg">
            Toggle bot features on or off
          </Text>
        </Box>

        {/* Save Button */}
        {hasChanges && (
          <HStack justify="center">
            <Button
              leftIcon={<Icon as={FaSave} />}
              variant="neon"
              size="lg"
              onClick={handleSaveChanges}
            >
              Save Changes
            </Button>
          </HStack>
        )}

        {/* Features Grid */}
        <SimpleGrid columns={{ base: 1, md: 2, lg: 3 }} spacing={6}>
          {features.map((feature) => (
            <Card key={feature.name} p={6}>
              <VStack spacing={4} align="stretch">
                <HStack justify="space-between" align="start">
                  <Box flex={1}>
                    <Text fontSize="lg" fontWeight="bold" mb={2}>
                      {feature.name.replace(/_/g, ' ')}
                    </Text>
                    <Text color="gray.400" fontSize="sm">
                      {feature.description}
                    </Text>
                  </Box>
                  <Badge
                    colorScheme={feature.enabled ? 'green' : 'gray'}
                    variant="subtle"
                  >
                    {feature.enabled ? 'ON' : 'OFF'}
                  </Badge>
                </HStack>

                <HStack justify="space-between" align="center">
                  <HStack>
                    <Icon
                      as={feature.enabled ? FaToggleOn : FaToggleOff}
                      color={feature.enabled ? 'neon.cyan' : 'gray.500'}
                      size="lg"
                    />
                    <Text fontSize="sm" color="gray.300">
                      {feature.enabled ? 'Enabled' : 'Disabled'}
                    </Text>
                  </HStack>

                  <Switch
                    size="lg"
                    colorScheme="cyan"
                    isChecked={feature.enabled}
                    onChange={() => handleToggle(feature.name)}
                  />
                </HStack>
              </VStack>
            </Card>
          ))}
        </SimpleGrid>

        {/* Summary */}
        <Card p={6}>
          <VStack spacing={4}>
            <Text fontSize="xl" fontWeight="bold">
              Feature Summary
            </Text>
            <HStack spacing={8} wrap="wrap">
              <Box textAlign="center">
                <Text fontSize="2xl" fontWeight="bold" color="neon.cyan">
                  {features.filter(f => f.enabled).length}
                </Text>
                <Text color="gray.400">Enabled</Text>
              </Box>
              <Box textAlign="center">
                <Text fontSize="2xl" fontWeight="bold" color="gray.500">
                  {features.filter(f => !f.enabled).length}
                </Text>
                <Text color="gray.400">Disabled</Text>
              </Box>
              <Box textAlign="center">
                <Text fontSize="2xl" fontWeight="bold" color="purple.400">
                  {features.length}
                </Text>
                <Text color="gray.400">Total</Text>
              </Box>
            </HStack>
          </VStack>
        </Card>
      </VStack>
    </Box>
  );
};

export default ToggleSwitch;
