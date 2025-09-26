---
mode: agent
---
Build a fun, high-end, energetic, and engaging studio for creating customizable music radio station playlist widgets.

Widget features should be broken down into the following granular, testable requirements, with "production-ready" meaning compliance with WCAG accessibility standards and compatibility with major browsers (Chrome, Firefox, Safari, Edge):
- Users can create and manage playlists by selecting and grouping multiple radio stations (e.g., up to 10 stations per playlist).
- Integrate APIs such as https://fi1.api.radio-browser.info/, https://de2.api.radio-browser.info/, and https://api.radio-browser.info/ to fetch radio stations.
- Support at least 40 different genres, with options to add more genres.
- Provide filtering and search capabilities for both stations and playlists.
- Allow users to customize widget button styles (play, pause, next, back), colors, effects, and animations.
- Enable volume controls with multiple steps.
- Allow image uploads for widget backgrounds or station icons.
- Provide equalizer and visualizer modules as optional features.
- Ensure widgets are embeddable and support both floating and flat styles.
- Allow users to choose widget shapes and styles (e.g., classic radio or modern radio).
- Enable real-time preview and drag-and-drop widget builder functionality.
- Ensure accessibility standards (keyboard navigation, screen reader support, color contrast) and internationalization/localization support.

Users should be able to customize widget features, including button styles (play, pause, next, back), colors, effects, animations, and volume controls with multiple steps. Additional customization options should include uploading images, adding equalizers, and visualizers. Widgets must be production-ready, embeddable on any website, and support both floating and flat styles.

Allow users to choose widget shapes and styles (e.g., classic radio or modern radio) and fully customize the appearance and functionality for maximum UI/UX. Enable connecting playlists to any created widget and provide endpoints for integration.

1. Build a high-end, energetic, and engaging widget creator and builder for music radio station playlists.
2. Integrate with https://fi1.api.radio-browser.info/, https://de2.api.radio-browser.info/, and https://api.radio-browser.info to fetch radio stations.
3. Support 40+ different genres, with options to add more genres, filter, and search results.
4. Allow users to build and create playlists by combining multiple stations (e.g., 10 stations per playlist).
5. Use open-source radio and music player registries such as Radio Browser, SHOUTcast, Icecast, and Dirble for customization.
6. Use multiple open-source radio and music player registries for customization.
7. Provide customization options for button styles, colors, effects, animations, and controls (play, pause, next, back, volume).
8. Allow users to change widget colors, upload images, add equalizers, and visualizers.
9. Ensure widgets are production-ready, floating, and embeddable on any website.
10. Offer widget style and shape customization (e.g., classic radio, modern radio).
11. Make widgets and radio stations fully customizable for maximum UI/UX.

Technical requirements:
- Support at least 40 genres, with options to add more via filters and search.
- Allow users to create playlists by grouping multiple stations (e.g., 10 stations per playlist).
- Integrate open-source radio/music player registries for customizable controls (play, pause, next, back, volume, etc.).
- Widgets must be embeddable (floating or flat) on any website, with production-ready code.
- Provide UI customization: colors, button styles, effects, animations, shape (classic/modern radio), and image uploads.
- Advanced features: optional equalizer and visualizer modules, with clear APIs for integration (e.g., REST or WebSocket endpoints, standardized JSON schema for configuration and data exchange).
- Data flow: user selects stations via API, builds playlists, customizes widget, and generates embeddable code with endpoints for playback and playlist management.

Step-by-step data flow:
1. User browses and searches radio stations via integrated APIs.
2. User selects stations and groups them into playlists.
3. User customizes widget appearance and features (buttons, colors, effects, etc.).
Additionally, all widgets and playlist builders must meet accessibility standards, specifically WCAG 2.1 Level AA compliance, utilize appropriate ARIA roles for interactive elements, ensure keyboard navigation, screen reader support, and sufficient color contrast, and support internationalization/localization using a standard framework (e.g., React Intl or i18next) with at least English, Spanish, French, German, and Chinese, and the ability to add more locales as needed.
5. User generates embeddable code for the widget and playlist endpoints.
6. Widget is deployed and interacts with backend for playback and playlist management.

System boundaries diagram:
[User] → [Frontend UI: Widget Builder] → [Backend API: Station/Playlist Management] → [Radio Browser APIs]
		 ↑
   [Real-time Preview & Customization]
		 ↓
[Embeddable Widget Code Output]
- User interaction: drag-and-drop widget builder, real-time preview, ability to link playlists between widgets (e.g., play playlist from widget 1 on widget 7).
- All widgets and radio stations must be fully customizable for maximum UI/UX.

```
Describe how you would architect and implement this system, including frontend, backend, and integration points.

Additionally, all widgets and playlist builders must meet accessibility standards (e.g., keyboard navigation, screen reader support, sufficient color contrast) and support internationalization/localization so users can interact in their preferred language.