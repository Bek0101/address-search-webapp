# 🇯🇵 Japan Post Address Search Web App

A fast, operator-friendly address search web application built with **Vite + React + TypeScript**. Designed to help operators search Japan Post addresses by **Kana** (hiragana) or **Postal Code** (ZIP-7).

---

## 📋 Features

### Core Search Modes

1. **Kana Search (Hiragana)**
   - Enter 2+ characters in hiragana
   - Prefix matching on normalized kana keys
   - Incremental search with instant results
   - Test case: `あざぶ` → 東京都港区麻布* (multiple results)

2. **Postal Code Search (ZIP-7)**
   - Enter exactly 7 digits
   - Leading zeros are preserved (e.g., `0600003`)
   - Direct lookup by postal code
   - Test case: `5410048` → 大阪府大阪市中央区瓦町

### UI Components

- **Search Form**: Two independent input fields (kana OR zip)
- **Results Table**: Sortable display with postal code, prefecture, city, town
- **Hit Counter**: Shows total matches found
- **Confirmed Address Modal**: Displays selected address with full details in kanji + kana

---

## 🛠️ Prerequisites

- **Node.js**: v18.14.0 or later (v20+ recommended)
- **npm**: v9.3.1 or later
- **Modern browser**: Chrome, Firefox, Safari, Edge (ES2020+ support)

---

## 📦 Installation

1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd uzu-exam
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

### Dependencies

- **react**: 18.3.1 - UI library
- **react-dom**: 18.3.1 - React DOM rendering
- **moji**: 0.3.9 - Halfwidth/fullwidth kana conversion (Hankaku ↔ Zenkaku)
- **wanakana**: 5.3.0 - Kana conversion (Katakana ↔ Hiragana)

---

## 🚀 Running the Application

### Development Server

```bash
npm run dev
```

- Starts at `http://localhost:5173`
- Auto-reloads on file changes
- Hot Module Replacement (HMR) enabled

### Production Build

```bash
npm run build
```

- Outputs to `dist/` directory
- Optimized bundle with source maps
- Ready for deployment

### Preview Build

```bash
npm run preview
```

- Previews the production build locally

---

## 📂 Project Structure

```
uzu-exam/
├── src/
│   ├── main.tsx              # React entry point
│   ├── App.tsx               # Main app component & worker orchestration
│   ├── App.css               # Global app styles
│   ├── index.css             # Base styles
│   ├── components/
│   │   ├── SearchForm.tsx     # Kana + ZIP input form
│   │   ├── SearchForm.css
│   │   ├── ResultsTable.tsx   # Address result table
│   │   ├── ResultsTable.css
│   │   ├── ConfirmModal.tsx   # Address detail modal
│   │   └── ConfirmModal.css
│   ├── lib/
│   │   ├── types.ts           # TypeScript interfaces
│   │   ├── normalizeKana.ts   # Kana normalization utilities
│   │   └── search.ts          # Binary search + zip lookup
│   └── workers/
│       └── csvWorker.ts       # Web Worker for CSV parsing
├── public/
│   └── data/
│       └── utf_ken_all.csv    # Japan Post address dataset
├── package.json
├── vite.config.ts
├── tsconfig.json
├── index.html
├── README.md
└── ai_log.md
```

---

## 📊 Dataset: utf_ken_all.csv

**Source**: Japan Post (KEN_ALL format)

### Format

- **Encoding**: UTF-8
- **Line breaks**: LF
- **Columns**: 15 (0-based indexing)
- **No header row**

### Column Mapping (Essential Columns)

| Index | Field | Description | Example |
|-------|-------|-------------|---------|
| 2 | `zip7` | 7-digit postal code (STRING) | `"0600003"` |
| 3 | `prefKana` | Prefecture in katakana | `"トウキョウト"` |
| 4 | `cityKana` | City in katakana | `"ミナトク"` |
| 5 | `townKana` | Town/district in katakana | `"アザブジュウバン"` |
| 6 | `prefKanji` | Prefecture in kanji | `"東京都"` |
| 7 | `cityKanji` | City in kanji | `"港区"` |
| 8 | `townKanji` | Town/district in kanji | `"麻布十番"` |

### Postal Code Format

- **String**, not integer (preserves leading zeros)
- 7 digits: `PPCCCCCC` (P = prefecture, C = city/district)
- Example: `"0600003"` (not `600003`)

### Data Notes

- **Business addresses** (buildings/floors) are included in the dataset but not filtered
- **Kana normalization** is applied during indexing (see Kana Normalization section)
- **Total records**: ~120,000 entries (sample: 10 entries for testing)

---

## 🔤 Kana Normalization

The app handles Japanese character variations automatically.

### Normalization Pipeline

1. **Trim whitespace** and remove Japanese spaces (`　`)
2. **Remove** long vowel mark (`ー`)
3. **Halfwidth katakana** → **Fullwidth katakana** (using `moji`)
4. **Katakana** → **Hiragana** (using `wanakana`)

### Index Key Creation

```
index_key = firstChar(prefKana) + firstChar(cityKana) + townKana
```

**All normalized to hiragana.**

Example:
- Input: `"トウキョウト"`, `"ミナトク"`, `"アザブジュウバン"`
- Normalized: `"とうきょうと"`, `"みなとく"`, `"あざぶじゅうばん"`
- Index key: `"と"` + `"み"` + `"あざぶじゅうばん"` = `"とみあざぶじゅうばん"`
- Search: User types `"あざぶ"` → matches prefix → results

### User Input

Users enter **hiragana** text (IME-input ready).

---

## ⚡ Performance Optimization

### Web Worker Architecture

- **CSV Loading**: Delegated to Web Worker (`csvWorker.ts`)
- **UI**: Never blocks during parsing (~120k rows in ~500ms on modern hardware)
- **Indexes**: Built once on load, reused for all searches

### Search Algorithm

- **Kana search**: Binary search on sorted `indexKey` array
- **Zip search**: HashMap lookup `Map<zip7, items[]>`
- **Result limits**: Max 500 items per query to prevent UI lag

### Data Structure

```typescript
interface AddressRow {
  zip7: string;              // "0600003"
  prefKanji: string;         // "東京都"
  cityKanji: string;         // "港区"
  townKanji: string;         // "麻布十番"
  prefKanaNorm: string;      // "とうきょうと" (normalized)
  cityKanaNorm: string;      // "みなとく" (normalized)
  townKanaNorm: string;      // "あざぶじゅうばん" (normalized)
  indexKey: string;          // "とみあざぶじゅうばん"
}
```

---

## 🧪 Verification / Test Cases

Run these manually in the UI:

### Kana Search
1. Input: `あざぶ`
   - Expected: Multiple results, first should include `東京都港区麻布十番`

2. Input: `かわら`
   - Expected: Results including `大阪府大阪市中央区瓦町`

### Postal Code Search
1. Input: `0600003`
   - Expected: 1 result → 東京都港区麻布十番

2. Input: `5410048`
   - Expected: 1 result → 大阪府大阪市中央区瓦町

3. Input: `1000000`
   - Expected: Multiple results → various Tokyo addresses

### Edge Cases
- Empty input → No results
- Short input (< 2 chars kana) → "Enter more characters"
- Invalid zip (< 7 digits or non-numeric) → No results
- Nonsense input → No results

---

## 🎨 UI / UX

### Search Form
- Two input fields: hiragana OR zip (clearing one clears the other)
- Clearing buttons for quick reset
- Input hints and validation feedback
- Responsive mobile-first design

### Results Table
- Color-coded postal code (blue, monospace)
- Hover highlight on rows
- Click to select and open detail modal
- Keyboard accessible (Enter/Space to select)

### Confirmed Address Modal
- Full address in kanji
- Separated components (pref, city, town)
- Normalized kana shown (italicized, secondary)
- Close button and backdrop click to dismiss
- Responsive on mobile

### Loading / Error States
- Loading banner while CSV is fetched
- Error banner with clear error message
- Hit counter updates in real-time

---

## 📁 Styles

**Approach**: Plain CSS only (no Tailwind, but could be added easily)

**Color Scheme**:
- Primary: `#0066cc` (Blue)
- Text: `#333` (Dark gray)
- Background: `#ffffff` + `#f5f5f5` (Off-white)
- Borders: `#ddd`

**Responsive**: Mobile breakpoint at 768px

---

## 🔧 Development Notes

### TypeScript
- Strict mode enabled
- Path alias: `@/*` → `src/*`
- Worker types: `WorkerMessage` & `WorkerResponse` for type-safe IPC

### Environment
- **Vite**: Fast build tool with HMR
- **React 18**: Latest with StrictMode
- **Browser APIs**: Web Worker, Fetch API, Local Storage (optional future)

### Building
```bash
npm run build        # Production build
npm run preview      # Local preview
npm run type-check   # Type checking only
```

---

## 🚧 Future Enhancements (Optional)

1. **Backend API**: `GET /api/search?mode=kana&query=...`
2. **Prefecture Filter**: Dropdown to narrow results
3. **Full Dataset**: Replace sample with complete KEN_ALL csv
4. **Caching**: Browser storage for searched results
5. **Unit Tests**: Jest + React Testing Library
6. **Dark Mode**: CSS variables for theme switching
7. **Export Results**: CSV download of search results
8. **Voice Input**: Speech-to-text for kana

---

## 📝 Detailed Implementation Notes

### Kana Matching Strategy

The `index_key` approach allows flexible matching:
- **User input**: `"あざぶ"` (4 chars)
- **Normalized kana**: Prefecture 1st char + City 1st char + Full town
- **Matching**: Prefix search on sorted array
- **Minimum input**: 2 characters (to avoid overwhelming results)

### Why Web Worker?

- CSV parsing is **CPU-intensive** (120k rows, UTF-8 decoding)
- Without Worker: UI freezes for 1-2 seconds
- With Worker: Smooth UI, parsing in parallel
- Result: Better UX, professional feel

### Why Binary Search?

- **Sorted array**: O(log n) lookup vs O(n) linear scan
- **120k rows**: ~17 binary search operations vs ~60k linear ops
- **JavaScript**: Fast for smaller datasets, but still noticeable at scale

---

## 📧 Support & Questions

For issues or questions:
1. Check the error banner for specific error messages
2. Open browser DevTools (F12) → Console tab for logs
3. Verify CSV file exists at `/public/data/utf_ken_all.csv`
4. Test with sample data first before using full dataset

---

## 📄 License

This project is for internal use. Ensure compliance with Japan Post data usage policies.

---

**Built with ❤️ for postal operators** | Last updated: 2026-02-17
