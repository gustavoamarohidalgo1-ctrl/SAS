from django.conf import settings
from elasticsearch import Elasticsearch
from elasticsearch_dsl import Search, Q
from elasticsearch_dsl.connections import connections
import logging

logger = logging.getLogger(__name__)


class ElasticSearchService:
    _instance = None
    
    def __new__(cls):
        if cls._instance is None:
            cls._instance = super().__new__(cls)
            cls._instance._initialized = False
        return cls._instance
    
    def __init__(self):
        if self._initialized:
            return
        
        self.client = Elasticsearch(
            [settings.ELASTICSEARCH_HOST],
            http_auth=(settings.ELASTICSEARCH_USER, settings.ELASTICSEARCH_PASSWORD),
            use_ssl=settings.ELASTICSEARCH_USE_SSL,
            verify_certs=True
        )
        
        connections.create_connection(
            hosts=[settings.ELASTICSEARCH_HOST],
            http_auth=(settings.ELASTICSEARCH_USER, settings.ELASTICSEARCH_PASSWORD),
            use_ssl=settings.ELASTICSEARCH_USE_SSL
        )
        
        self._initialized = True
    
    def index_document(self, index_name, document_id, document):
        try:
            self.client.index(
                index=index_name,
                id=document_id,
                body=document
            )
            return True
        except Exception as e:
            logger.error(f"Error indexing document: {e}")
            return False
    
    def search(self, index_name, query, filters=None, sort=None, from_=0, size=10):
        try:
            s = Search(index=index_name)
            
            if query:
                s = s.query(
                    Q('multi_match', query=query, fields=['*'], type='best_fields')
                )
            
            if filters:
                for field, value in filters.items():
                    if isinstance(value, list):
                        s = s.filter('terms', **{field: value})
                    else:
                        s = s.filter('term', **{field: value})
            
            if sort:
                s = s.sort(*sort)
            
            s = s[from_:from_ + size]
            
            response = s.execute()
            
            return {
                'total': response.hits.total.value,
                'results': [hit.to_dict() for hit in response.hits],
                'aggregations': response.aggregations.to_dict() if hasattr(response, 'aggregations') else {}
            }
        except Exception as e:
            logger.error(f"Error searching: {e}")
            return {'total': 0, 'results': [], 'aggregations': {}}
    
    def delete_document(self, index_name, document_id):
        try:
            self.client.delete(index=index_name, id=document_id)
            return True
        except Exception as e:
            logger.error(f"Error deleting document: {e}")
            return False
    
    def create_index(self, index_name, mappings):
        try:
            if not self.client.indices.exists(index=index_name):
                self.client.indices.create(index=index_name, body=mappings)
            return True
        except Exception as e:
            logger.error(f"Error creating index: {e}")
            return False
    
    def bulk_index(self, index_name, documents):
        try:
            from elasticsearch.helpers import bulk
            
            actions = [
                {
                    '_index': index_name,
                    '_id': doc['id'],
                    '_source': doc
                }
                for doc in documents
            ]
            
            bulk(self.client, actions)
            return True
        except Exception as e:
            logger.error(f"Error bulk indexing: {e}")
            return False


search_service = ElasticSearchService()
