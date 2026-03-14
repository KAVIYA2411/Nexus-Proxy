# NexusProxy

An enterprise-grade, microservice-based Intercepting Proxy and Web Application Security Fuzzer.

## Description
NexusProxy is a modern cybersecurity tool designed to intercept, modify, and analyze network traffic between a web browser and the internet. It provides a real-time HTTP/HTTPS traffic feed, request and response tampering capabilities, an automated Intruder module for payload fuzzing, and a live vulnerability Threat Feed. The application features a modular architecture, isolating the high-performance network proxy engine from the data persistence API.

## Architecture & Tools
- **Frontend Panel**: React 18, React Router, Redux Toolkit, Tailwind CSS v3, shadcn/ui.
- **Proxy Microservice**: Node.js, `http-mitm-proxy`, WebSockets (`ws`).
- **Core API Backend**: Java 21, Spring Boot 3, Spring Security (JWT).
- **Database**: PostgreSQL with Spring Data JPA (Hibernate).

## Prerequisites
1. **Node.js** (v18+)
2. **Java JDK 21+**
3. **PostgreSQL** (Running on default port `5432`)

## Deployment Procedure

### 1. Database Setup
Ensure PostgreSQL is running locally and create an empty database named `nexusproxy`:
```sql
CREATE DATABASE nexusproxy;
```
*(Default credentials expected: `postgres` / `postgres`)*

### 2. Frontend Dependencies
Navigate to the frontend directory and install the React packages:
```bash
cd frontend
npm install
```

### 3. Proxy Microservice Dependencies
Navigate to the proxy backend directory and install the MITM driver packages:
```bash
cd backend
npm install
```

## Running the Application

To start the full architecture, you will need to run the three microservices in separate terminal windows:

**1. Start the Java Spring Boot Core API:**
```bash
cd java-backend
./mvnw spring-boot:run
```
*(Runs on `http://localhost:8080`)*

**2. Start the Node.js MITM Proxy Engine & WebSocket Hub:**
```bash
cd backend
npm start
```
*(Proxy Listener binds to `127.0.0.1:8080`, WebSocket on `port 3000`)*

**3. Start the React Frontend Dashboard:**
```bash
cd frontend
npm run dev
```
*(Web UI serves on `http://localhost:5173`)*

## Post-Launch: Intercepting Traffic
1. Access the web interface at `http://localhost:5173`.
2. Configure your system or browser Proxy Settings to route HTTP/HTTPS traffic through `127.0.0.1:8080`.
3. To intercept encrypted HTTPS sites, install the dynamically generated CA Certificate located at `backend/.http-mitm-proxy/certs/ca.pem` into your browser's Trusted Root Certification Authorities store.
