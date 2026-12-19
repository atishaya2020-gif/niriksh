import unittest

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.ext.compiler import compiles
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.security import create_access_token, hash_password
from app.db.models import Base, User
from app.db.postgres import get_db
from app.main import app


@compiles(JSONB, "sqlite")
def compile_jsonb_sqlite(type_, compiler, **kw):
    return compiler.visit_JSON(type_, **kw)


class SignupAndRoleTests(unittest.TestCase):
    def setUp(self):
        self.engine = create_engine(
            "sqlite:///:memory:",
            connect_args={"check_same_thread": False},
            poolclass=StaticPool,
        )
        Base.metadata.create_all(self.engine)
        self.session = sessionmaker(bind=self.engine)()
        app.dependency_overrides[get_db] = lambda: self.session
        self.client = TestClient(app)

        self.admin = User(
            username="admin",
            password_hash=hash_password("admin12345"),
            role="ADMIN",
            status="ACTIVE",
            is_active=True,
        )
        self.session.add(self.admin)
        self.session.commit()
        self.admin_headers = {"Authorization": f"Bearer {create_access_token(self.admin)}"}

    def tearDown(self):
        app.dependency_overrides.clear()
        self.session.close()
        Base.metadata.drop_all(self.engine)

    def signup(self, **overrides):
        payload = {
            "username": "vikram",
            "password": "strongpass1",
            "full_name": "Vikramaditya Singh",
            "requested_role": "SENIOR_INVESTIGATOR",
            "department": "Cyber Crime",
            "state": "Punjab",
        }
        payload.update(overrides)
        return self.client.post("/api/auth/signup", json=payload)

    def login(self, username="vikram", password="strongpass1"):
        return self.client.post("/api/auth/login", json={"username": username, "password": password})

    def test_signup_sets_role_and_waits_for_verification(self):
        response = self.signup()
        self.assertEqual(response.status_code, 201)
        user = response.json()["user"]
        self.assertEqual(user["role"], "SENIOR_INVESTIGATOR")
        self.assertEqual(user["status"], "PENDING_VERIFICATION")

        blocked = self.login()
        self.assertEqual(blocked.status_code, 403)
        self.assertIn("verification", blocked.json()["detail"])

    def test_admin_roles_cannot_be_requested(self):
        for role in ("ADMIN", "SUPER_ADMIN", "nonsense"):
            self.assertEqual(self.signup(requested_role=role).status_code, 400)

    def test_duplicate_username_rejected(self):
        self.signup()
        self.assertEqual(self.signup().status_code, 409)

    def test_approved_user_logs_in_with_fixed_role(self):
        user_id = self.signup().json()["user"]["id"]
        approve = self.client.patch(
            f"/api/admin/users/{user_id}/status",
            json={"status": "ACTIVE"},
            headers=self.admin_headers,
        )
        self.assertEqual(approve.status_code, 200)

        response = self.login()
        self.assertEqual(response.status_code, 200)
        body = response.json()
        self.assertEqual(body["user"]["role"], "SENIOR_INVESTIGATOR")

        me = self.client.get("/api/auth/me", headers={"Authorization": f"Bearer {body['access_token']}"})
        self.assertEqual(me.json()["role"], "SENIOR_INVESTIGATOR")
        self.assertEqual(me.json()["full_name"], "Vikramaditya Singh")

    def test_suspended_and_blocked_users_cannot_log_in(self):
        user_id = self.signup().json()["user"]["id"]
        for status in ("SUSPENDED", "BLOCKED"):
            self.client.patch(
                f"/api/admin/users/{user_id}/status",
                json={"status": status},
                headers=self.admin_headers,
            )
            self.assertEqual(self.login().status_code, 403)

    def test_admin_cannot_change_own_role_or_status(self):
        own_role = self.client.patch(
            f"/api/admin/users/{self.admin.id}/role",
            json={"role": "VIEWER"},
            headers=self.admin_headers,
        )
        self.assertEqual(own_role.status_code, 400)
        own_status = self.client.patch(
            f"/api/admin/users/{self.admin.id}/status",
            json={"status": "SUSPENDED"},
            headers=self.admin_headers,
        )
        self.assertEqual(own_status.status_code, 400)

    def test_non_admin_cannot_change_roles(self):
        user_id = self.signup().json()["user"]["id"]
        self.client.patch(
            f"/api/admin/users/{user_id}/status",
            json={"status": "ACTIVE"},
            headers=self.admin_headers,
        )
        token = self.login().json()["access_token"]
        response = self.client.patch(
            f"/api/admin/users/{user_id}/role",
            json={"role": "ADMIN"},
            headers={"Authorization": f"Bearer {token}"},
        )
        self.assertEqual(response.status_code, 403)

    def test_case_creator_can_see_case_and_same_state_officer_can_view(self):
        ids = {}
        for name, role in (("vikram", "SENIOR_INVESTIGATOR"), ("ananya", "VIEWER")):
            ids[name] = self.signup(username=name, requested_role=role).json()["user"]["id"]
            self.client.patch(f"/api/admin/users/{ids[name]}/status", json={"status": "ACTIVE"}, headers=self.admin_headers)
        other_state = self.signup(username="amit", requested_role="VIEWER", state="Haryana").json()["user"]["id"]
        self.client.patch(f"/api/admin/users/{other_state}/status", json={"status": "ACTIVE"}, headers=self.admin_headers)

        def headers(name):
            token = self.login(username=name).json()["access_token"]
            return {"Authorization": f"Bearer {token}"}

        created = self.client.post(
            "/api/cases",
            json={"case_number": "C-1", "title": "Test case"},
            headers=headers("vikram"),
        )
        self.assertEqual(created.status_code, 200)
        case_id = created.json()["id"]

        self.assertEqual(self.client.get(f"/api/cases/{case_id}", headers=headers("vikram")).status_code, 200)
        self.assertEqual(self.client.get(f"/api/cases/{case_id}", headers=headers("ananya")).status_code, 200)
        self.assertEqual(self.client.get(f"/api/cases/{case_id}", headers=headers("amit")).status_code, 404)

    def test_only_super_admin_grants_super_admin(self):
        user_id = self.signup().json()["user"]["id"]
        response = self.client.patch(
            f"/api/admin/users/{user_id}/role",
            json={"role": "SUPER_ADMIN"},
            headers=self.admin_headers,
        )
        self.assertEqual(response.status_code, 403)


if __name__ == "__main__":
    unittest.main()
