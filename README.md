# Lead Engine Plus

**Lead Engine Plus** is a powerful, all-in-one Business Discovery Tool and Outreach CRM designed to help professionals, agencies, and sales teams find local businesses and manage their outreach pipelines effortlessly. 

Built with a modern tech stack, Lead Engine Plus offers a sleek interface, robust scraping capabilities, and a structured database to keep your lead generation running smoothly.

---

## 🌟 Key Features

### 🔍 Multi-Source Discovery Engine
Find local businesses anywhere in the world using multiple data sources:
*   **Official Google Places API**: High-accuracy, rich data extraction (requires API key).
*   **Free Google Scraper**: Extracts data directly from Google Search results without needing an API key.
*   **Free Bing Maps Scraper**: Broadens your search by pulling business data from Microsoft Bing Local results.
*   **OpenStreetMap (OSM)**: A completely free, community-driven database for discovering local shops and amenities.

### 📊 Deep Data Extraction
Our discovery engine doesn't just find names; it captures actionable data:
*   Real Business Names (filtered for noise)
*   Accurate Phone Numbers
*   Website URLs
*   Direct "View on Map" Links (Google/Bing Maps)
*   Ratings and Review Counts

### 💼 Integrated Outreach CRM
Manage the leads you discover without ever leaving the app:
*   **Pipeline Management**: Track leads through customizable stages (New, Contacted, Replied, Closed).
*   **Lead Details**: Add custom notes, track contact status, and view deep insights.
*   **Sorting & Filtering**: Easily sort leads by website availability, score, or rating.

### 📈 Analytics Dashboard
Gain immediate insight into your outreach efforts with a comprehensive dashboard featuring stats on conversion rates, leads by city, and pipeline distribution.

---

## 💻 Tech Stack

**Frontend:**
*   **React 18** with **Vite**
*   **Tailwind CSS** & **shadcn/ui** for styling and components
*   **TanStack Query** for state management
*   **Lucide React** for beautiful iconography
*   **Orval** for automatic API client generation

**Backend:**
*   **Node.js** & **Express**
*   **Zod** for strict type validation
*   **Cheerio** for lightning-fast HTML parsing (Scraping)

**Database:**
*   **MySQL / MariaDB** 
*   **Drizzle ORM** for type-safe database interactions

---

## 🚀 Getting Started

### Prerequisites
*   [Node.js](https://nodejs.org/) (v18 or higher recommended)
*   [pnpm](https://pnpm.io/) (Package manager)
*   A running instance of MySQL or MariaDB

### Installation

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/onoyima/lead-engine.git
    cd lead-engine
    ```

2.  **Install dependencies:**
    ```bash
    pnpm install
    ```

3.  **Environment Setup:**
    *   Rename `.env.example` to `.env` in the root directory.
    *   Update the `DATABASE_URL` with your MySQL connection string.
    *   *(Optional)* Add your `GOOGLE_PLACES_API_KEY` if you plan to use the official Google API source.
    ```env
    DATABASE_URL=mysql://root@localhost:3306/lead_engin
    GOOGLE_PLACES_API_KEY=your_api_key_here
    ```

4.  **Database Migration:**
    Push the database schema to your MySQL instance:
    ```bash
    pnpm run db:push
    ```

5.  **Start the Development Server:**
    Run the application concurrently (Frontend + Backend):
    ```bash
    pnpm run dev
    ```
    *   The frontend will be available at `http://localhost:5180` (or similar port).
    *   The backend API runs on `http://localhost:5002`.

---

## 🛠️ Usage

1.  Navigate to the **Run Scan** page.
2.  Enter a City (and optionally a Country and Category).
3.  Select your preferred **Data Source** (e.g., Free Bing Maps Scraper).
4.  Click **Run Discovery Scan**.
5.  Review the found leads, use the "View on Map" buttons to verify, and save the best candidates to your CRM pipeline!

---

## 📄 License
This project is licensed under the MIT License.
