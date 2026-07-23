# SaaS Platform

A comprehensive multi-tenant SaaS platform built with Django backend, React frontend, Docker infrastructure, and extensive business features.

## Tech Stack

- **Backend**: Python/Django + PostgreSQL
- **Frontend**: React + TypeScript + Tailwind CSS + Vite
- **Infrastructure**: Docker Compose, Redis, Celery
- **Monitoring**: Prometheus, Grafana

## Features

### Core Features
- **Project Management** - Create, manage, and track projects with kanban boards
- **Team Collaboration** - Real-time messaging, channels, and direct messages
- **Time Tracking** - Track time on tasks with manual and automatic logging
- **Goals & OKRs** - Set and track objectives with measurable key results

### Business Features
- **Billing & Subscriptions** - Plans, invoices, and payment management
- **Analytics & Reports** - Advanced charts, dashboards, and custom reports
- **Workflow Automation** - Automate repetitive tasks with custom triggers
- **Integrations** - Connect with GitHub, Slack, Jira, Figma, and more

### Security Features
- **Two-Factor Authentication** - Enhanced account security
- **Audit Logging** - Track all activity in your workspace
- **API Keys** - Generate and manage API keys for integrations

### UI/UX Features
- **Landing Page** - Beautiful public marketing page
- **Dark Mode** - Light, dark, and system theme support
- **Responsive Design** - Works on desktop, tablet, and mobile
- **Modern UI** - Gradient colors, animations, and glass effects

## Pages (25 total)

| Route | Page |
|-------|------|
| `/` | Landing Page |
| `/login` | Login |
| `/dashboard` | Dashboard |
| `/projects` | Projects |
| `/projects/:id` | Project Detail |
| `/kanban` | Kanban Board |
| `/calendar` | Calendar |
| `/messages` | Messages |
| `/goals` | Goals & OKRs |
| `/team` | Team |
| `/time-tracking` | Time Tracking |
| `/files` | File Manager |
| `/workflows` | Workflows |
| `/billing` | Billing |
| `/analytics` | Analytics |
| `/reports` | Reports |
| `/integrations` | Integrations |
| `/audit` | Audit Log |
| `/notifications` | Notifications |
| `/settings` | Settings |
| `/help` | Help Center |
| `/changelog` | Changelog |

## Quick Start

### Prerequisites
- Docker and Docker Compose
- Git

### Installation

1. Clone the repository:
```bash
git clone https://github.com/gustavoamarohidalgo1-ctrl/SAS.git
cd SAS
```

2. Start the application:
```bash
docker compose up -d
```

3. Access the application:
- Frontend: http://localhost:3000
- API: http://localhost:8000/api
- Admin: http://localhost:8000/admin

### Default Credentials
- **Username**: admin
- **Password**: admin

## Docker Services

| Service | Description | Port |
|---------|-------------|------|
| `app` | Django backend | 8000 |
| `frontend` | React frontend | 3000 |
| `db` | PostgreSQL database | 5433 |
| `redis` | Redis cache | 6379 |
| `celery` | Background tasks | - |
| `nginx` | Reverse proxy | 80 |
| `prometheus` | Metrics | 9090 |
| `grafana` | Dashboards | 3001 |

## Development

### Backend Development
```bash
# Run migrations
docker compose exec app python manage.py migrate

# Create superuser
docker compose exec app python manage.py createsuperuser

# Run tests
docker compose exec app python manage.py test
```

### Frontend Development
```bash
# Install dependencies
cd frontend && npm install

# Run development server
npm run dev

# Build for production
npm run build
```

## Project Structure

```
SAS/
├── apps/                 # Django applications
│   ├── analytics/       # Analytics and reporting
│   ├── apikeys/         # API key management
│   ├── audit/           # Audit logging
│   ├── authentication_2fa/ # Two-factor auth
│   ├── billing/         # Billing and subscriptions
│   ├── chat/            # Real-time messaging
│   ├── clientportal/    # Client portal
│   ├── core/            # Core functionality
│   ├── forms/           # Form builder
│   ├── integrations/    # Third-party integrations
│   ├── notifications/   # Notification system
│   ├── projects/        # Project management
│   ├── realtime/        # Real-time features
│   ├── storage/         # File storage
│   ├── tenants/         # Multi-tenancy
│   ├── timetracking/    # Time tracking
│   ├── users/           # User management
│   └── workflows/       # Workflow automation
├── config/              # Django configuration
├── frontend/            # React frontend
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── hooks/       # Custom hooks
│   │   ├── services/    # API services
│   │   ├── stores/      # State management
│   │   ├── types/       # TypeScript types
│   │   └── utils/       # Utility functions
│   └── ...
├── k8s/                 # Kubernetes manifests
├── terraform/           # Infrastructure as code
├── docker-compose.yml   # Docker configuration
└── manage.py           # Django management
```

## API Endpoints

### Authentication
- `POST /api/auth/login/` - Login
- `POST /api/auth/logout/` - Logout
- `POST /api/auth/register/` - Register

### Projects
- `GET /api/projects/` - List projects
- `POST /api/projects/` - Create project
- `GET /api/projects/:id/` - Get project
- `PUT /api/projects/:id/` - Update project
- `DELETE /api/projects/:id/` - Delete project

### Tasks
- `GET /api/projects/:id/tasks/` - List tasks
- `POST /api/projects/:id/tasks/` - Create task
- `PUT /api/tasks/:id/` - Update task
- `DELETE /api/tasks/:id/` - Delete task

### Billing
- `GET /api/billing/plans/` - List plans
- `GET /api/billing/subscriptions/` - Get subscription
- `POST /api/billing/subscriptions/` - Create subscription
- `GET /api/billing/invoices/` - List invoices

### Analytics
- `GET /api/analytics/metrics/overview/` - Metrics overview
- `GET /api/analytics/reports/` - List reports
- `GET /api/analytics/dashboards/` - List dashboards

## Environment Variables

Create a `.env` file in the root directory:

```env
# Django
DEBUG=True
SECRET_KEY=your-secret-key
DATABASE_URL=postgres://postgres:postgres@db:5432/saas_platform

# Redis
REDIS_URL=redis://redis:6379/0

# Frontend
VITE_API_URL=http://localhost:8000/api
```

## Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

- **Documentation**: http://localhost:3000/help
- **Email**: support@saasplatform.com
- **GitHub Issues**: https://github.com/gustavoamarohidalgo1-ctrl/SAS/issues
