# Dream11 Clone - API Endpoints Reference

> Note: Any route labeled with `[AUTH]` requires the `Authorization: Bearer <your_jwt_token>` header.

---
## 👤 1. Auth (`/api/auth`)

### Register
**POST** `/api/auth/register`
**Body:** `{ "username": "vicky", "email": "vicky@test.com", "password": "password123" }`

### Login
**POST** `/api/auth/login`
**Body:** `{ "email": "vicky@test.com", "password": "password123" }`

### Get Profile
**GET** `/api/auth/profile` `[AUTH]`
*(Returns user info including wallet balance)*

---
## 🏏 2. Matches (`/api/matches`)

### View Current/Live Matches
**GET** `/api/matches/current` `[AUTH]`

### View Upcoming Matches
**GET** `/api/matches/upcoming` `[AUTH]`

### Sync Matches to Database (MUST DO FIRST)
**POST** `/api/matches/sync` `[AUTH]`
*(Fetches 25 live matches from CricketData.org and saves them into your MongoDB)*

### Get Specific Match & Players
**GET** `/api/matches/:id` `[AUTH]`
*(Replace `:id` with your MongoDB Match _id)*

---
## 🏆 3. Contests (`/api/contests`)

### Create Contest
**POST** `/api/contests` `[AUTH]`
**Body:** 
```json
{
  "matchId": "API_MATCH_UUID", 
  "name": "Mega Contest",
  "entryFee": 50,
  "maxPlayers": 100,
  "type": "mega",
  "prizePool": 4000,
  "winningAmount": 1000,
  "spotsLeft": 100,
  "status": "open"
}
```

### Join Contest
**POST** `/api/contests/join` `[AUTH]`
**Body:** `{ "joinCode": "CONTEST_INVITE_CODE_HERE" }`

### Get My Contests
**GET** `/api/contests/my` `[AUTH]`

### Get Single Contest Details
**GET** `/api/contests/:id` `[AUTH]`

### 🔥 Calculate Points Engine
**POST** `/api/contests/:id/calculate` `[AUTH]`
*(Replace `:id` with contest _id. This pulls live scorecards and calculates points for everyone!)*

---
## 👥 4. Teams (`/api/teams`)

### Create Team
**POST** `/api/teams` `[AUTH]`
**Body:** 
```json
{
  "contestId": "MONGODB_CONTEST_ID",
  "teamName": "Vicky XI",
  "captain": "player1_api_id",
  "viceCaptain": "player2_api_id",
  "players": [
    { "playerId": "api_id", "name": "Virat Kohli", "team": "IND", "role": "batsman", "credits": 10 },
    ... (must be exactly 11 players respecting role min/max and credit rules)
  ]
}
```

### Get My Team for Contest
**GET** `/api/teams/:contestId` `[AUTH]`

### Edit My Team (Only before match starts)
**PUT** `/api/teams/:id` `[AUTH]`
*(Replace `:id` with team _id. Pass down the same body structure as Create Team above)*
