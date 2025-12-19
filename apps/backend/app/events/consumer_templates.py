"""
Kafka Consumer Templates - Example consumers for different topics
These are templates that can be run as separate services
"""
from confluent_kafka import Consumer, KafkaError
import json
import os
from typing import Callable, Dict, Any

class KafkaConsumer:
    """Base Kafka consumer class"""
    
    def __init__(self, topic: str, group_id: str):
        self.topic = topic
        self.group_id = group_id
        self.bootstrap_servers = os.getenv("KAFKA_BOOTSTRAP_SERVERS", "localhost:9092")
        self.consumer = Consumer({
            'bootstrap.servers': self.bootstrap_servers,
            'group.id': group_id,
            'auto.offset.reset': 'earliest'
        })
        self.consumer.subscribe([topic])
    
    def consume(self, handler: Callable[[Dict[str, Any]], None]):
        """
        Consume messages and call handler function
        """
        try:
            while True:
                msg = self.consumer.poll(timeout=1.0)
                if msg is None:
                    continue
                if msg.error():
                    if msg.error().code() == KafkaError._PARTITION_EOF:
                        continue
                    else:
                        print(f"Consumer error: {msg.error()}")
                        break
                
                try:
                    data = json.loads(msg.value().decode('utf-8'))
                    handler(data)
                except Exception as e:
                    print(f"Error processing message: {e}")
                    continue
        except KeyboardInterrupt:
            print("Consumer interrupted")
        finally:
            self.consumer.close()

# Example consumer handlers

def handle_cleaned_reports(data: Dict[str, Any]):
    """
    Handler for ml.cleaned.reports topic
    Processes cleaned reports and triggers signal aggregation
    """
    print(f"Processing cleaned report: {data.get('reportId')}")
    # TODO: Save to database
    # TODO: Trigger signal aggregation engine
    pass

def handle_candidate_signals(data: Dict[str, Any]):
    """
    Handler for signals.candidate topic
    Processes candidate signals and creates signal records
    """
    print(f"Processing candidate signal: {data.get('signalId')}")
    # TODO: Save to signals table
    # TODO: Notify doctors for validation
    pass

def handle_validations(data: Dict[str, Any]):
    """
    Handler for signals.validations topic
    Processes validation responses and updates signal confidence
    """
    print(f"Processing validation: {data.get('validationId')}")
    # TODO: Update validations table
    # TODO: Trigger validation engine
    pass

# Example usage:
# if __name__ == "__main__":
#     consumer = KafkaConsumer("ml.cleaned.reports", "cleaned-reports-consumer")
#     consumer.consume(handle_cleaned_reports)

