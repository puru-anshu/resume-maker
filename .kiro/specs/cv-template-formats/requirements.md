# Requirements Document

## Introduction

This feature adds ten new CV template formats — Altair, Bellatrix, Capella, Cyrus, Indus, Lyra, Orion, Rigel, Sirius, and Vega — inspired by Resumey.pro's professionally designed templates, to the existing Markdown CV Studio application. The templates apply different CSS styling to the same markdown content, functioning like visual "filters" for resumes. The existing Design panel is extended with a template selector and additional customization controls for colors, spacing, and layout options per template.

## Glossary

- **Template_Selector**: A UI control in the Design panel that allows the user to choose between available CV template formats (Classic, Altair, Bellatrix, Capella, Cyrus, Indus, Lyra, Orion, Rigel, Sirius, Vega)
- **Classic_Template**: The existing single-column resume layout with accent-colored headings and horizontal rule separators
- **Altair_Template**: A clean minimalist single-column CV template with thin accent lines, generous whitespace, and understated typography
- **Bellatrix_Template**: A modern CV template featuring a bold full-width colored banner header and contemporary sans-serif typography
- **Capella_Template**: An elegant two-column CV template with a narrow left sidebar for dates and labels and a wider right content area
- **Cyrus_Template**: A traditional academic-style CV template with serif fonts, understated borders, and formal spacing
- **Indus_Template**: A professionally styled CV template featuring a clean, modern single-column layout with a distinctive header block, bold typography, and card-style section grouping
- **Lyra_Template**: A creative modern CV template with asymmetric layout, colored section dividers, and a contemporary feel
- **Orion_Template**: A professionally styled CV template featuring a sidebar layout with a colored left column for contact details and section headings, and a main content area on the right
- **Rigel_Template**: A compact professional CV template with tight spacing, optimized for fitting more content on a single page
- **Sirius_Template**: An executive-style CV template with a prominent name header, subtle gray accents, and refined typography
- **Vega_Template**: A tech-focused CV template with monospace elements, code-inspired styling, and a developer-friendly aesthetic
- **Design_Panel**: The existing sidebar panel in the application that contains styling controls (page size, font, colors, spacing, etc.)
- **Resume_Preview**: The live preview area on the right side of the application that renders the markdown as a styled resume
- **Template_CSS_Class**: A CSS class applied to the resume page container that activates a specific template's styling rules
- **Accent_Color**: The primary color used for headings, borders, and decorative elements in a template
- **Secondary_Color**: An additional color used by templates that support two-tone color schemes (e.g., sidebar background in Orion, banner background in Bellatrix)
- **Design_State**: The collection of all design settings stored in localStorage, including template selection and customization values

## Requirements

### Requirement 1: Template Selection

**User Story:** As a user, I want to choose between different CV template formats, so that I can present my resume in different professional styles without changing the markdown content.

#### Acceptance Criteria

1. THE Design_Panel SHALL display a Template_Selector control with eleven options: "Classic", "Altair", "Bellatrix", "Capella", "Cyrus", "Indus", "Lyra", "Orion", "Rigel", "Sirius", and "Vega"
2. WHEN the user selects a template from the Template_Selector, THE Resume_Preview SHALL apply the corresponding Template_CSS_Class to the resume page container within 200ms
3. WHEN the user selects a template from the Template_Selector, THE Resume_Preview SHALL re-render the resume using the selected template's CSS styling without modifying the markdown content
4. THE Template_Selector SHALL default to "Classic" when no previous Design_State exists in localStorage
5. WHEN the application loads with a saved Design_State, THE Template_Selector SHALL restore the previously selected template

### Requirement 2: Classic Template Preservation

**User Story:** As a user, I want the existing resume style to remain available as the "Classic" template, so that I do not lose the current layout when new templates are added.

#### Acceptance Criteria

1. WHEN "Classic" is selected in the Template_Selector, THE Resume_Preview SHALL render the resume using the existing single-column layout with accent-colored headings and horizontal rule separators
2. WHEN "Classic" is selected, THE Design_Panel SHALL display all existing design controls (page size, title alignment, font family, font scale, line height, section spacing, accent colour, picture style)
3. THE Classic_Template SHALL produce identical visual output to the current application styling for the same markdown content and design settings

### Requirement 3: Orion Template

**User Story:** As a user, I want an Orion template format inspired by Resumey.pro, so that I can present my resume in a sidebar-based professional layout.

#### Acceptance Criteria

1. WHEN "Orion" is selected in the Template_Selector, THE Resume_Preview SHALL render the resume with a two-column layout: a colored sidebar on the left and a main content area on the right
2. WHEN "Orion" is selected, THE Orion_Template SHALL display the first H1 heading as the candidate name in the main content area with a large, bold typographic treatment
3. WHEN "Orion" is selected, THE Orion_Template SHALL render H2 section headings as styled labels within the sidebar column using the Accent_Color
4. WHEN "Orion" is selected, THE Orion_Template SHALL render section content (paragraphs, lists, H3 subheadings) in the main content area
5. WHEN "Orion" is selected, THE Design_Panel SHALL display a Secondary_Color picker for the sidebar background color in addition to the existing Accent_Color control
6. WHEN "Orion" is selected, THE Orion_Template SHALL use the user-selected Accent_Color for headings and decorative elements
7. WHEN "Orion" is selected, THE Orion_Template SHALL use the user-selected Secondary_Color as the sidebar background

### Requirement 4: Indus Template

**User Story:** As a user, I want an Indus template format inspired by Resumey.pro, so that I can present my resume in a clean, modern single-column layout with distinctive typography.

#### Acceptance Criteria

1. WHEN "Indus" is selected in the Template_Selector, THE Resume_Preview SHALL render the resume in a single-column layout with a prominent header block containing the candidate name and contact information
2. WHEN "Indus" is selected, THE Indus_Template SHALL display the first H1 heading as the candidate name inside a colored header block using the Accent_Color as the background
3. WHEN "Indus" is selected, THE Indus_Template SHALL render the first paragraph following the H1 (contact details) inside the header block with contrasting text color
4. WHEN "Indus" is selected, THE Indus_Template SHALL render H2 section headings with a left border accent and bold uppercase styling
5. WHEN "Indus" is selected, THE Indus_Template SHALL visually group content under each H2 heading with subtle card-style containers (light background, rounded corners)
6. WHEN "Indus" is selected, THE Indus_Template SHALL use the user-selected Accent_Color for the header block background and section heading accents

### Requirement 5: Altair Template

**User Story:** As a user, I want an Altair template format, so that I can present my resume in a clean minimalist style with generous whitespace and understated elegance.

#### Acceptance Criteria

1. WHEN "Altair" is selected in the Template_Selector, THE Resume_Preview SHALL render the resume in a single-column layout with generous whitespace and thin accent lines separating sections
2. WHEN "Altair" is selected, THE Altair_Template SHALL display the first H1 heading as the candidate name with a lightweight, large-size typographic treatment and minimal decoration
3. WHEN "Altair" is selected, THE Altair_Template SHALL render H2 section headings with a thin horizontal accent line below each heading using the Accent_Color
4. WHEN "Altair" is selected, THE Altair_Template SHALL use increased vertical spacing between sections compared to the Classic_Template to create an airy, open feel
5. WHEN "Altair" is selected, THE Altair_Template SHALL use the user-selected Accent_Color for accent lines and heading text

### Requirement 6: Bellatrix Template

**User Story:** As a user, I want a Bellatrix template format, so that I can present my resume with a bold, modern header banner and contemporary typography.

#### Acceptance Criteria

1. WHEN "Bellatrix" is selected in the Template_Selector, THE Resume_Preview SHALL render the resume in a single-column layout with a full-width colored banner at the top containing the candidate name and contact information
2. WHEN "Bellatrix" is selected, THE Bellatrix_Template SHALL display the first H1 heading as the candidate name inside the colored banner with large, bold sans-serif typography and white text
3. WHEN "Bellatrix" is selected, THE Bellatrix_Template SHALL render the first paragraph following the H1 (contact details) inside the banner with contrasting light text
4. WHEN "Bellatrix" is selected, THE Bellatrix_Template SHALL render H2 section headings with bold sans-serif styling and a colored underline using the Accent_Color
5. WHEN "Bellatrix" is selected, THE Design_Panel SHALL display a Secondary_Color picker for the banner background color in addition to the existing Accent_Color control
6. WHEN "Bellatrix" is selected, THE Bellatrix_Template SHALL use the user-selected Accent_Color for section heading underlines and decorative elements
7. WHEN "Bellatrix" is selected, THE Bellatrix_Template SHALL use the user-selected Secondary_Color as the banner background

### Requirement 7: Capella Template

**User Story:** As a user, I want a Capella template format, so that I can present my resume in an elegant two-column layout with dates and labels on the left and content on the right.

#### Acceptance Criteria

1. WHEN "Capella" is selected in the Template_Selector, THE Resume_Preview SHALL render the resume in a two-column layout with a narrow left column for dates and labels and a wider right column for content
2. WHEN "Capella" is selected, THE Capella_Template SHALL display the first H1 heading as the candidate name spanning the full width with elegant serif typography
3. WHEN "Capella" is selected, THE Capella_Template SHALL render H2 section headings in the left column as small uppercase labels using the Accent_Color
4. WHEN "Capella" is selected, THE Capella_Template SHALL render section content (paragraphs, lists, H3 subheadings) in the right column
5. WHEN "Capella" is selected, THE Capella_Template SHALL separate the left and right columns with a thin vertical line using the Accent_Color
6. WHEN "Capella" is selected, THE Capella_Template SHALL use the user-selected Accent_Color for column dividers, section labels, and decorative elements

### Requirement 8: Cyrus Template

**User Story:** As a user, I want a Cyrus template format, so that I can present my resume in a traditional academic style with formal typography and understated borders.

#### Acceptance Criteria

1. WHEN "Cyrus" is selected in the Template_Selector, THE Resume_Preview SHALL render the resume in a single-column layout with serif fonts, formal spacing, and understated borders
2. WHEN "Cyrus" is selected, THE Cyrus_Template SHALL display the first H1 heading as the candidate name centered with traditional serif typography and a double-line border below
3. WHEN "Cyrus" is selected, THE Cyrus_Template SHALL render H2 section headings with small caps styling and a thin bottom border
4. WHEN "Cyrus" is selected, THE Cyrus_Template SHALL use wider margins and increased paragraph spacing compared to the Classic_Template to create a formal academic feel
5. WHEN "Cyrus" is selected, THE Cyrus_Template SHALL use the user-selected Accent_Color for borders and heading text

### Requirement 9: Lyra Template

**User Story:** As a user, I want a Lyra template format, so that I can present my resume with a creative, modern aesthetic featuring asymmetric layout and colored section dividers.

#### Acceptance Criteria

1. WHEN "Lyra" is selected in the Template_Selector, THE Resume_Preview SHALL render the resume in a single-column layout with an asymmetric visual style and colored section dividers
2. WHEN "Lyra" is selected, THE Lyra_Template SHALL display the first H1 heading as the candidate name with a large, left-aligned typographic treatment and a thick colored bar to the left using the Accent_Color
3. WHEN "Lyra" is selected, THE Lyra_Template SHALL render H2 section headings with a colored block divider above each section using the Accent_Color
4. WHEN "Lyra" is selected, THE Lyra_Template SHALL use alternating subtle background tints on section groups to create visual rhythm
5. WHEN "Lyra" is selected, THE Lyra_Template SHALL use the user-selected Accent_Color for section dividers, heading accents, and decorative elements

### Requirement 10: Rigel Template

**User Story:** As a user, I want a Rigel template format, so that I can present my resume in a compact layout optimized for fitting more content on a single page.

#### Acceptance Criteria

1. WHEN "Rigel" is selected in the Template_Selector, THE Resume_Preview SHALL render the resume in a single-column layout with reduced spacing and compact typography
2. WHEN "Rigel" is selected, THE Rigel_Template SHALL display the first H1 heading as the candidate name with a condensed, bold typographic treatment and minimal vertical space below
3. WHEN "Rigel" is selected, THE Rigel_Template SHALL render H2 section headings inline with a colored background pill using the Accent_Color and reduced margin
4. WHEN "Rigel" is selected, THE Rigel_Template SHALL use tighter line height, reduced section gaps, and smaller margins compared to the Classic_Template
5. WHEN "Rigel" is selected, THE Rigel_Template SHALL use the user-selected Accent_Color for heading background pills and decorative elements

### Requirement 11: Sirius Template

**User Story:** As a user, I want a Sirius template format, so that I can present my resume in an executive style with a prominent name header and refined typography.

#### Acceptance Criteria

1. WHEN "Sirius" is selected in the Template_Selector, THE Resume_Preview SHALL render the resume in a single-column layout with a prominent name header, subtle gray accents, and refined typography
2. WHEN "Sirius" is selected, THE Sirius_Template SHALL display the first H1 heading as the candidate name with extra-large, refined serif typography and a subtle gray horizontal rule below
3. WHEN "Sirius" is selected, THE Sirius_Template SHALL render H2 section headings with uppercase tracking, gray text color, and a thin gray bottom border
4. WHEN "Sirius" is selected, THE Sirius_Template SHALL use a muted gray palette for structural elements (borders, rules, secondary text) while using the Accent_Color sparingly for links and key highlights
5. WHEN "Sirius" is selected, THE Sirius_Template SHALL use the user-selected Accent_Color for links and selective emphasis elements

### Requirement 12: Vega Template

**User Story:** As a user, I want a Vega template format, so that I can present my resume with a tech-focused, developer-friendly aesthetic featuring code-inspired styling.

#### Acceptance Criteria

1. WHEN "Vega" is selected in the Template_Selector, THE Resume_Preview SHALL render the resume in a single-column layout with monospace typography elements and code-inspired visual styling
2. WHEN "Vega" is selected, THE Vega_Template SHALL display the first H1 heading as the candidate name with monospace font and a terminal-style prompt decoration or code-bracket motif
3. WHEN "Vega" is selected, THE Vega_Template SHALL render H2 section headings with monospace font, a leading comment-style marker (e.g., "//"), and the Accent_Color
4. WHEN "Vega" is selected, THE Vega_Template SHALL use a light code-editor-inspired background tint and syntax-highlight-style color accents for key elements
5. WHEN "Vega" is selected, THE Vega_Template SHALL use the user-selected Accent_Color for code-style decorations, heading markers, and link styling

### Requirement 13: Design Controls Per Template

**User Story:** As a user, I want the design customization controls to adapt based on the selected template, so that I only see relevant options for the active template.

#### Acceptance Criteria

1. THE Design_Panel SHALL display the following controls for all templates: page size, font family, font scale, line height, section spacing, accent colour, and picture style
2. WHEN "Orion" or "Bellatrix" is selected, THE Design_Panel SHALL additionally display a Secondary_Color picker with a hex input field
3. WHEN a template other than "Orion" or "Bellatrix" is selected, THE Design_Panel SHALL hide the Secondary_Color picker
4. WHEN "Classic" is selected, THE Design_Panel SHALL display the title alignment control
5. WHEN a template other than "Classic" is selected, THE Design_Panel SHALL hide the title alignment control (these templates have fixed title positioning)

### Requirement 14: Design State Persistence

**User Story:** As a user, I want my template selection and customization settings to be saved, so that my choices persist across browser sessions.

#### Acceptance Criteria

1. WHEN the user changes any design setting including the template selection, THE Design_State SHALL be saved to localStorage within the existing storage key
2. WHEN the application loads, THE Design_Panel SHALL restore all saved design settings including the selected template and Secondary_Color value
3. IF localStorage is unavailable or the saved data is corrupted, THEN THE Design_Panel SHALL fall back to default values (Classic template, default accent color #1a5f4a, default secondary color #2c3e50)

### Requirement 15: Print and PDF Compatibility

**User Story:** As a user, I want the selected template to render correctly when printing or saving as PDF, so that the printed output matches the on-screen preview.

#### Acceptance Criteria

1. WHEN the user prints or saves as PDF, THE selected template's layout and styling SHALL be preserved in the printed output
2. WHEN printing with the Orion_Template selected, THE printed output SHALL maintain the two-column sidebar layout
3. WHEN printing with the Indus_Template selected, THE printed output SHALL maintain the header block and card-style section grouping
4. WHEN printing with the Capella_Template selected, THE printed output SHALL maintain the two-column date-content layout
5. WHEN printing with any template selected, THE printed output SHALL preserve the template-specific typography, spacing, and decorative elements
6. THE print stylesheet SHALL hide the application UI (topbar, editor, design panel) while preserving the full template styling for all eleven templates

### Requirement 16: Template Transition

**User Story:** As a user, I want switching between templates to feel smooth and responsive, so that I can quickly compare how my resume looks in different formats.

#### Acceptance Criteria

1. WHEN the user switches templates via the Template_Selector, THE Resume_Preview SHALL apply the new template styling without a full page reload
2. WHEN the user switches templates, THE Resume_Preview SHALL preserve the current markdown content in the editor without modification
3. WHEN the user switches from a template with a Secondary_Color setting to one without, THE Design_State SHALL retain the Secondary_Color value so it is restored if the user switches back
