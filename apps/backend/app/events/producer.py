"""
Kafka Producer - Wrapper for publishing events to Kafka topics
"""
from confluent_kafka import Producer
from confluent_kafka.admin import AdminClient, NewTopic
import json
import os
from typing import Dict, Any, Optional

class KafkaProducer:
    """Kafka producer for publishing events"""
    
    def __init__(self):
        self.bootstrap_servers = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
        self.producer = Producer({
            'bootstrap.servers': self.bootstrap_servers,
            'client.id': 'aushadhi-net-producer'
        })
        self._ensure_topics_exist()
    
    def _ensure_topics_exist(self):
        """Ensure required Kafka topics exist"""
        admin_client = AdminClient({'bootstrap.servers': self.bootstrap_servers})
        
        topics = [
            'raw.social.posts',
            'user.reports.raw',
            'hospital.adrs',
            'ml.cleaned.reports',
            'signals.candidate',
            'signals.validations'
        ]
        
        topic_list = [NewTopic(topic, num_partitions=3, replication_factor=1) for topic in topics]
        
        # TODO: Create topics if they don't exist
        # futures = admin_client.create_topics(topic_list)
        # for topic, future in futures.items():
        #     try:
        #         future.result()
        #     except Exception as e:
        #         print(f"Failed to create topic {topic}: {e}")
    
    def publish(self, topic: str, data: Dict[str, Any], key: Optional[str] = None):
        """
        Publish message to Kafka topic
        """
        try:
            message = json.dumps(data).encode('utf-8')
            self.producer.produce(
                topic,
                value=message,
                key=key.encode('utf-8') if key else None,
                callback=self._delivery_callback
            )
            self.producer.poll(0)
        except Exception as e:
            print(f"Error publishing to {topic}: {e}")
            raise
    
    def flush(self, timeout: float = 10.0):
        """Flush pending messages"""
        self.producer.flush(timeout)
    
    @staticmethod
    def _delivery_callback(err, msg):
        """Delivery callback for Kafka producer"""
        if err:
            print(f"Message delivery failed: {err}")
        else:
            print(f"Message delivered to {msg.topic()} [{msg.partition()}]")

# Singleton instance
kafka_producer = KafkaProducer()

