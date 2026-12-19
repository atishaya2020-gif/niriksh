import logging

from neo4j import GraphDatabase
from neo4j.exceptions import ServiceUnavailable, SessionExpired, AuthError
from app.core.config import settings


def get_provenance_filter(param_name: str = "authorized_case_ids") -> str:
    # Filter for relationship provenance:
    # r.case_id IN $authorized_case_ids OR ANY(c IN r.evidence_case_ids WHERE c IN $authorized_case_ids)
    return f"(r.case_id IN ${param_name} OR ANY(c IN r.evidence_case_ids WHERE c IN ${param_name}))"


class Neo4jClient:
    def __init__(self):
        self.driver = GraphDatabase.driver(
            settings.neo4j_uri,
            auth=(settings.neo4j_user, settings.neo4j_password),
            # Fail fast when Neo4j is down instead of hanging the request
            # past the frontend's timeout.
            connection_timeout=10,
            max_transaction_retry_time=10,
        )

    def close(self):
        self.driver.close()

    def execute(self, query: str, **params):
        with self.driver.session() as session:
            return session.run(query, **params).data()

    def execute_optional(self, query: str, **params):
        """Like execute(), but returns [] when Neo4j is unreachable.

        Use only for summary numbers (dashboard, case overview) so those
        pages still load from PostgreSQL while the graph database is down.
        """
        try:
            return self.execute(query, **params)
        except (ServiceUnavailable, SessionExpired, AuthError, OSError) as exc:
            logging.getLogger(__name__).warning("Neo4j unavailable: %s", exc)
            return []

    def execute_write_batch(self, query: str, rows: list[dict]):
        if not rows:
            return
        with self.driver.session() as session:
            session.execute_write(lambda tx: tx.run(query, rows=rows).consume())


neo4j_client = Neo4jClient()