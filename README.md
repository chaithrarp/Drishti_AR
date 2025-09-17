# DRISHTI - AR Cultural Navigator

## Project Structure

```
drishti/
├── index.html              # Main landing page with monument cards
├── style.css              # Global styles for the main page
├── script.js              # Main page interactions and functionality
├── monument-detail.css    # Styles for individual monument pages
├── monument-detail.js     # Monument detail page functionality
│
├── Monument Pages
│   ├── taj-mahal.html    # Taj Mahal detail page
│   ├── red-fort.html     # Red Fort detail page
│   ├── qutub-minar.html  # Qutub Minar detail page
│   ├── konark.html       # Konark Sun Temple detail page
│   └── hampi.html        # Hampi detail page
│
└── assets/
    ├── images/           # Monument images and visual assets
    │   ├── Hampi.jpg
    │   ├── konark.jpg
    │   ├── qutab-minar.jpg
    │   ├── red-fort.jpeg
    │   └── taj-mahal.jpg
    │
    └── models/           # 3D models for AR experiences
        └── taj-mahal/    # Taj Mahal 3D model assets
            ├── model.bin  # Binary model data
            └── model.gltf # Main GLTF model file
```

### File Descriptions

Core Files:
- `index.html`: Main entry point of the application, showcasing all monuments in a grid layout
- `style.css`: Contains global styling for the main page layout, monument cards, and responsive design
- `script.js`: Handles main page interactions, monument card clicks, and navigation
- `monument-detail.css`: Styling for individual monument detail pages
- `monument-detail.js`: Implements monument-specific functionality and AR experience features

Monument Pages:
Each monument HTML file (e.g., `taj-mahal.html`, `red-fort.html`, etc.) contains:
- Detailed historical information
- AR viewer integration
- Architectural highlights
- Cultural significance
- Image galleries

Assets:
- `images/`: Contains high-quality photographs of each monument
- `models/`: Contains 3D models for AR experiences
  - Currently includes the Taj Mahal model in GLTF format with its binary data
