# Dynamic Knowledge Base System

A RESTful API for managing interconnected topics and resources with version control, hierarchical structures, and role-based permissions. Built with TypeScript, Express, and advanced OOP principles.

## Features

- **Version Control**: Full versioning system for topics - updates create new versions while preserving history
- **Hierarchical Topics**: Parent-child relationships forming tree structures
- **Custom Pathfinding**: BFS algorithm to find shortest paths between topics in the hierarchy
- **Role-Based Access Control**: Admin, Editor, and Viewer roles with different permissions
- **Design Patterns**: Factory, Strategy, Composite, and Singleton patterns
- **SOLID Principles**: Clean architecture with separation of concerns
- **Comprehensive Testing**: Unit and integration tests with Jest

## Architecture

### Design Patterns Implemented

1. **Factory Pattern**: Creating entities (Topic, Resource, User) with validation
2. **Strategy Pattern**: Permission handling based on user roles
3. **Composite Pattern**: Hierarchical topic tree structure
4. **Singleton Pattern**: Database, Logger and Token instances

### Project Structure

```
knowledge-base-system/
├── src/
│   ├── models/              # Entity models (Topic, Resource, User)
│   ├── patterns/            # Design pattern implementations
│   ├── services/            # Business logic layer
│   ├── controllers/         # Request handlers
│   ├── routes/              # API route definitions
│   ├── middleware/          # Authentication, validation, error handling
│   ├── utils/               # Database and Logger utilities
│   ├── config.ts            # Configuration
│   ├── app.ts               # Express app setup
│   └── index.ts             # Entry point
├── tests/                   # Test files
├── data/                    # JSON database storage
└── package.json
```

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn

### Installation

1. Clone the repository:
```bash
git clone git@github.com:diogeneszilli/dynamic-knowledge-base-system.git
cd dynamic-knowledge-base-system
```

2. Install dependencies:
```bash
npm install
```

3. Create environment file:
```bash
cp .env.example .env
```

4. Build the project:
```bash
npm run build
```

5. Start the server:
```bash
npm run dev
```

The API will be available at `http://localhost:3000`

### Authentication

All requests (except user creation and login) require the `authorization` header with a JWT token.

```bash
authorization: Bearer <jwt_token>
```

### Topics

#### Create Topic
```http
POST /api/topics
Content-Type: application/json
authorization: Bearer <jwt_token>

{
  "name": "Machine Learning",
  "content": "Introduction to ML concepts",
  "parentId": null
}
```

#### Get Topic (Latest Version)
```http
GET /api/topics/:id
authorization: Bearer <jwt_token>
```

#### Get Specific Version
```http
GET /api/topics/:id?version=2
authorization: Bearer <jwt_token>
```

#### Get All Versions
```http
GET /api/topics/:id/versions
authorization: Bearer <jwt_token>
```

#### Get Topic Tree (Recursive)
```http
GET /api/topics/:id/tree
authorization: Bearer <jwt_token>
```

#### Find Shortest Path
```http
GET /api/topics/path?startId=<topic-id>&endId=<topic-id>
authorization: Bearer <jwt_token>
```

#### Update Topic (Creates New Version)
```http
PUT /api/topics/:id
Content-Type: application/json
authorization: Bearer <jwt_token>

{
  "name": "Updated Topic Name",
  "content": "Updated content"
}
```

#### Delete Topic
```http
DELETE /api/topics/:id
authorization: Bearer <jwt_token>
```

### Resources

#### Create Resource
```http
POST /api/resources
Content-Type: application/json
authorization: Bearer <jwt_token>

{
  "topicId": "<topic-id>",
  "url": "https://example.com/resource",
  "description": "Helpful article",
  "type": "article"
}
```

Types: `video`, `article`, `pdf`, `link`, `image`

#### Get Resource
```http
GET /api/resources/:id
authorization: Bearer <jwt_token>
```

#### Get Resources by Topic
```http
GET /api/resources/topic/:topicId
authorization: Bearer <jwt_token>
```

#### Update Resource
```http
PUT /api/resources/:id
Content-Type: application/json
authorization: Bearer <jwt_token>

{
  "url": "https://example.com/updated",
  "description": "Updated description",
  "type": "article"
}
```

#### Delete Resource
```http
DELETE /api/resources/:id
authorization: Bearer <jwt_token>
```

### Users

#### Create User
```http
POST /api/users
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "role": "Editor"
}
```

#### User Login
```http
POST /api/users/login
Content-Type: application/json

{
  "email": "john@example.com"
}
```

Roles: `Admin`, `Editor`, `Viewer`

#### Get User
```http
GET /api/users/:id
authorization: Bearer <jwt_token>
```

#### Get All Users
```http
GET /api/users
authorization: Bearer <jwt_token>
```

#### Update User
```http
PUT /api/users/:id
Content-Type: application/json
authorization: Bearer <jwt_token>

{
  "name": "John Smith",
  "role": "Admin"
}
```

#### Delete User
```http
DELETE /api/users/:id
authorization: Bearer <admin_jwt_token>
```

## Permission System

### Role Capabilities

| Action | Admin | Editor | Viewer |
|--------|-------|--------|--------|
| Read   | Yes   | Yes    | Yes    |
| Create | Yes   | Yes    | No     |
| Update | Yes   | Yes    | No     |
| Delete | Yes   | No     | No     |

## Testing

Run all tests:
```bash
npm test
```

Run tests with coverage:
```bash
npm test -- --coverage
```

Run tests in watch mode:
```bash
npm run test:watch
```

### Test Coverage

The project includes:
- Unit tests for all services
- Pathfinding algorithm tests
- Integration tests for complete workflows
- Permission system tests

## Version Control System

The system implements immutable versioning:

1. Creating a topic generates version 1
2. Updating creates a new version (v2, v3, etc.)
3. All previous versions are preserved
4. Each version has a unique ID: `{originalId}_v{version}`
5. Latest version is retrieved by default

Example:
```
Topic "Machine Learning" (ID: abc123)
├── v1: abc123 (original)
├── v2: abc123_v2
└── v3: abc123_v3 (latest)
```

## Hierarchical Structure

Topics can form tree structures:

```
AI Fundamentals (root)
├── Machine Learning
│   ├── Supervised Learning
│   │   ├── Classification
│   │   └── Regression
│   └── Unsupervised Learning
└── Neural Networks
    └── Deep Learning
```

## Pathfinding Algorithm

Custom BFS implementation to find shortest paths between topics:

```typescript
// Find path from "Classification" to "Deep Learning"
GET /api/topics/path?startId=class-id&endId=deep-id

Response:
{
  "found": true,
  "path": ["class-id", "supervised-id", "ml-id", "ai-id", "nn-id", "deep-id"],
  "distance": 5,
  "topics": [...]
}
```

## Development

### Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Build production bundle
- `npm start` - Start production server
- `npm test` - Run tests
- `npm run lint` - Lint code

### Database

The system uses a JSON file database (`data/database.json`) for persistence. The database is loaded on startup and saved after each operation.

### Error Handling

All errors are handled by a global error handler that returns consistent JSON responses:

```json
{
  "error": "Error message",
  "statusCode": 400
}
```

## Example Usage

### Complete Workflow

1. **Create a user**:
```bash
curl -X POST http://localhost:3000/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Alice","email":"alice@test.com","role":"Editor"}'
```

2. **Login with a user**:
```bash
curl -X POST http://localhost:3000/api/users/login \
  -H "Content-Type: application/json" \
  -d '{"email":"alice@test.com"}'
```

3. **Create a root topic**:
```bash
curl -X POST http://localhost:3000/api/topics \
  -H "Content-Type: application/json" \
  -H "authorization: Bearer <jwt_token>" \
  -d '{"name":"Programming","content":"Root topic for programming"}'
```

4. **Create a child topic**:
```bash
curl -X POST http://localhost:3000/api/topics \
  -H "Content-Type: application/json" \
  -H "authorization: Bearer <jwt_token>" \
  -d '{"name":"Python","content":"Python programming","parentId":"<parent-id>"}'
```

5. **Update topic (creates v2)**:
```bash
curl -X PUT http://localhost:3000/api/topics/<topic-id> \
  -H "Content-Type: application/json" \
  -H "authorization: Bearer <jwt_token>" \
  -d '{"name":"Python 3","content":"Updated Python content"}'
```

6. **Get topic tree**:
```bash
curl http://localhost:3000/api/topics/<topic-id>/tree \
  -H "authorization: Bearer <jwt_token>"
```

7. **Add a resource**:
```bash
curl -X POST http://localhost:3000/api/resources \
  -H "Content-Type: application/json" \
  -H "authorization: Bearer <jwt_token>" \
  -d '{"topicId":"<topic-id>","url":"https://python.org","description":"Official Python docs","type":"article"}'
```

## Key Features Implemented

- CRUD operations for Topics, Resources, and Users
- Version control with immutable versions
- Hierarchical topic structure
- Recursive topic tree retrieval
- Custom shortest path algorithm (BFS)
- Role-based permissions (Strategy pattern)
- Factory pattern for entity creation
- Composite pattern for hierarchies
- Comprehensive error handling
- Request validation with Joi
- Unit and integration tests
- SOLID principles throughout

## License

MIT
