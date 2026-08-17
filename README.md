# INDYpendent Bytes - Buyer Allocation Acknowledgment Frontend

Phase 1 foundation for the buyer allocation acknowledgment system. Built with Next.js, React, and TypeScript.

## Project Overview

This frontend enables buyers to:
- View system-published allocations (full or reduced)
- Acknowledge allocations within deadline
- Ask questions to coordinators
- Report factual errors
- Report exceptions (safety/quality issues)

**Important:** Buyers do NOT select quantities or modify allocations. All quantities are system-determined.

## Technology Stack

- **Framework:** Next.js 14 with TypeScript
- **Styling:** TailwindCSS 3.3
- **HTTP Client:** Fetch API with timeout and idempotency
- **State Management:** React useReducer
- **Accessibility:** WCAG 2.1 AA compliant

## Project Structure


## Setup & Installation

### Prerequisites

- Node.js v18+ (download from https://nodejs.org/)
- npm v10+

### Installation

```bash
# Clone repository
git clone https://github.com/[username]/buyer-allocation-acknowledgment-frontend.git
cd buyer-allocation-acknowledgment-frontend

# Install dependencies
npm install

# Create .env.local (copy from .env.example)
cp .env.example .env.local
```

### Environment Variables

Create `.env.local`:


## Running Locally

```bash
# Start development server
npm run dev

# Open browser
http://localhost:3000/allocation/alloc_001
```

Should show LOADING state → READY state with allocation details.

## Building for Production

```bash
# Build
npm run build

# Start production server
npm start
```

## Testing

```bash
# Run unit tests (Vitest)
npm test

# Run E2E tests (Playwright)
npm run test:e2e
```

## UI States (9 Required)

1. **LOADING** - Skeleton loaders while fetching
2. **READY** - Allocation dashboard displayed
3. **ACKNOWLEDGE_MODAL** - Confirmation dialog
4. **QUESTION_MODAL** - Question submission form
5. **ERROR_MODAL** - Error reporting form
6. **EXCEPTION_MODAL** - Exception reporting form
7. **SUBMITTING** - Processing request
8. **ACKNOWLEDGED** - Success screen
9. **ACKNOWLEDGMENT_OVERDUE** - Deadline passed

## API Endpoints (IND-18/IND-20)

### GET Endpoints
- `GET /allocations/:allocation_id` - Fetch single allocation
- `GET /buyers/:buyer_id/allocations?week_id=Y` - Fetch buyer's allocations

### POST Endpoints (with Idempotency)
- `POST /buyers/:buyer_id/allocations/:allocation_id/acknowledge` - Acknowledge full
- `POST /buyers/:buyer_id/allocations/:allocation_id/acknowledge-reduced` - Acknowledge reduced
- `POST /buyers/:buyer_id/allocations/:allocation_id/question` - Submit question
- `POST /buyers/:buyer_id/allocations/:allocation_id/report` - Report error/exception

**Headers:** `Idempotency-Key`, `Authorization: Bearer {token}`

## Accessibility

- WCAG 2.1 AA compliant
- Semantic HTML
- Keyboard navigation (Tab, Enter, Escape)
- Screen reader support (aria-label, aria-live)
- Focus management
- Color contrast ≥4.5:1

## Responsive Design

- Mobile: <600px
- Tablet: 600-1023px
- Desktop: 1024px+

## Phase 1 Completion Checklist

- [x] LOADING state (skeleton loaders)
- [x] READY state (allocation dashboard)
- [x] All 4 modals (Acknowledge, Question, Error, Exception)
- [x] State machine (useReducer, 9 states)
- [x] API client (6 endpoints, idempotency, error handling)
- [x] Type system (allocation, UI states, API contracts)
- [x] Utilities (date/currency/deadline formatting)
- [x] WCAG 2.1 AA accessibility
- [x] Responsive design
- [x] Documentation

## Dependencies (22 Key Packages)

### Production
- react@^18.2.0
- next@^14.0.0
- tailwindcss@^3.3.0
- uuid@^9.0.0

### Development
- typescript@^5.0.0
- vitest@^0.34.0
- @playwright/test@^1.40.0

See `package.json` for complete list.

## Known Limitations (Phase 1)

- Mock API mode (switch to real backend in Phase 2)
- Hardcoded buyerId (`buyer-123`)
- No authentication integration yet
- No test suite yet (Phase 5)

## Phase 2 Roadmap

- Backend API integration (IND-18)
- Test data/fixtures (IND-20)
- Integration testing
- Error recovery flows
- Mobile refinements

## Contributing

See CONTRIBUTING.md for workflow standards.

## License

Proprietary - INDYpendent Bytes

## Support

For issues or questions, contact the development team via Linear or Slack.

