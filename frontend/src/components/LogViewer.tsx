import React, { useState, useEffect } from 'react';
import {
  Box,
  VStack,
  Text,
  Card,
  Button,
  Icon,
  HStack,
  Badge,
  Spinner,
  Select,
  Input,
  InputGroup,
  InputLeftElement,
  useToast,
} from '@chakra-ui/react';
import { FaSearch, FaDownload, FaTrash, FaHistory } from 'react-icons/fa';

interface LogEntry {
  timestamp: Date;
  sender: string;
  content: string;
  type: string;
  chatId: string;
  isGroup: boolean;
}

const LogViewer: React.FC = () => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<LogEntry[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const toast = useToast();

  useEffect(() => {
    fetchLogs();
  }, []);

  useEffect(() => {
    filterLogs();
  }, [logs, searchTerm, filterType]);

  const fetchLogs = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/logs/messages');
      const data = await response.json();

      if (data.success) {
        setLogs(data.data);
      }
    } catch (error) {
      console.error('Error fetching logs:', error);
      toast({
        title: 'Error',
        description: 'Failed to load logs',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    } finally {
      setIsLoading(false);
    }
  };

  const filterLogs = () => {
    let filtered = logs;

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(log =>
        log.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.sender.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    // Filter by type
    if (filterType !== 'all') {
      filtered = filtered.filter(log => log.type === filterType);
    }

    setFilteredLogs(filtered);
  };

  const handleClearLogs = async () => {
    try {
      const response = await fetch('http://localhost:3001/api/logs', {
        method: 'DELETE',
      });

      if (response.ok) {
        setLogs([]);
        toast({
          title: 'Success',
          description: 'Logs cleared successfully',
          status: 'success',
          duration: 3000,
          isClosable: true,
        });
      }
    } catch (error) {
      console.error('Error clearing logs:', error);
      toast({
        title: 'Error',
        description: 'Failed to clear logs',
        status: 'error',
        duration: 5000,
        isClosable: true,
      });
    }
  };

  const handleExportLogs = () => {
    const logData = filteredLogs.map(log => ({
      timestamp: new Date(log.timestamp).toISOString(),
      sender: log.sender,
      content: log.content,
      type: log.type,
      chatType: log.isGroup ? 'group' : 'private',
    }));

    const blob = new Blob([JSON.stringify(logData, null, 2)], {
      type: 'application/json',
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `whatsapp-bot-logs-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    toast({
      title: 'Success',
      description: 'Logs exported successfully',
      status: 'success',
      duration: 3000,
      isClosable: true,
    });
  };

  const formatTimestamp = (timestamp: Date) => {
    return new Date(timestamp).toLocaleString();
  };

  const getMessageTypeColor = (type: string) => {
    switch (type) {
      case 'text': return 'blue';
      case 'image': return 'green';
      case 'video': return 'purple';
      case 'audio': return 'orange';
      case 'document': return 'red';
      default: return 'gray';
    }
  };

  if (isLoading) {
    return (
      <Box textAlign="center" py={8}>
        <Spinner size="xl" color="neon.cyan" />
        <Text mt={4}>Loading logs...</Text>
      </Box>
    );
  }

  return (
    <Box w="full" maxW="1200px">
      <VStack spacing={6} align="stretch">
        {/* Header */}
        <Box textAlign="center">
          <Text fontSize="3xl" fontWeight="bold" mb={2}>
            Message Logs
          </Text>
          <Text color="gray.400" fontSize="lg">
            View and manage bot activity logs
          </Text>
        </Box>

        {/* Controls */}
        <Card p={6}>
          <VStack spacing={4}>
            <HStack spacing={4} w="full" wrap="wrap">
              <InputGroup maxW="300px">
                <InputLeftElement>
                  <Icon as={FaSearch} color="gray.400" />
                </InputLeftElement>
                <Input
                  placeholder="Search logs..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
              </InputGroup>

              <Select
                maxW="200px"
                value={filterType}
                onChange={(e) => setFilterType(e.target.value)}
              >
                <option value="all">All Types</option>
                <option value="text">Text</option>
                <option value="image">Image</option>
                <option value="video">Video</option>
                <option value="audio">Audio</option>
                <option value="document">Document</option>
              </Select>

              <Button
                leftIcon={<Icon as={FaDownload} />}
                variant="neon"
                onClick={handleExportLogs}
              >
                Export
              </Button>

              <Button
                leftIcon={<Icon as={FaTrash} />}
                variant="glass"
                colorScheme="red"
                onClick={handleClearLogs}
              >
                Clear Logs
              </Button>
            </HStack>

            <HStack spacing={8}>
              <Text fontSize="sm" color="gray.400">
                Total Logs: {logs.length}
              </Text>
              <Text fontSize="sm" color="gray.400">
                Filtered: {filteredLogs.length}
              </Text>
            </HStack>
          </VStack>
        </Card>

        {/* Logs List */}
        <VStack spacing={4} align="stretch">
          {filteredLogs.length === 0 ? (
            <Card p={8} textAlign="center">
              <Icon as={FaHistory} size="3xl" color="gray.500" mb={4} />
              <Text fontSize="lg" color="gray.400">
                {logs.length === 0 ? 'No logs available' : 'No logs match your search'}
              </Text>
            </Card>
          ) : (
            filteredLogs.map((log, index) => (
              <Card key={index} p={4}>
                <VStack spacing={3} align="stretch">
                  <HStack justify="space-between" align="start">
                    <Box>
                      <HStack spacing={2} mb={1}>
                        <Text fontWeight="bold">{log.sender}</Text>
                        <Badge
                          colorScheme={log.isGroup ? 'purple' : 'blue'}
                          size="sm"
                        >
                          {log.isGroup ? 'Group' : 'Private'}
                        </Badge>
                        <Badge
                          colorScheme={getMessageTypeColor(log.type)}
                          size="sm"
                        >
                          {log.type}
                        </Badge>
                      </HStack>
                      <Text fontSize="sm" color="gray.400">
                        {formatTimestamp(log.timestamp)}
                      </Text>
                    </Box>
                  </HStack>

                  <Text
                    bg="gray.800"
                    p={3}
                    borderRadius="md"
                    fontFamily="mono"
                    fontSize="sm"
                    wordBreak="break-word"
                  >
                    {log.content}
                  </Text>
                </VStack>
              </Card>
            ))
          )}
        </VStack>
      </VStack>
    </Box>
  );
};

export default LogViewer;
