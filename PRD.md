# Story Pointing (Planning Poker) Application

A collaborative real-time estimation tool that enables Agile teams to estimate user stories using the Planning Poker methodology with Fibonacci sequence voting cards.

**Experience Qualities**:
1. **Collaborative** - Seamless real-time interaction between team members with instant feedback and synchronized state
2. **Intuitive** - Clear visual hierarchy and familiar card-based interface that requires no learning curve
3. **Professional** - Clean, focused design that maintains team engagement during estimation sessions

**Complexity Level**: Light Application (multiple features with basic state)
- Manages room state, user roles, and voting mechanics with real-time synchronization but doesn't require user accounts or complex data persistence

## Essential Features

### Room Management
- **Functionality**: Create new estimation rooms with unique codes and join existing rooms
- **Purpose**: Enables teams to organize separate estimation sessions and control access
- **Trigger**: User clicks "Create Room" or enters room code in "Join Room" input
- **Progression**: Click create → Generate 6-digit room code → Display room → Share code with team → Others join via code
- **Success criteria**: Multiple users can join the same room and see shared state

### Role Assignment
- **Functionality**: Assign facilitator role to room creator, participants to joiners
- **Purpose**: Controls who can reveal votes and manage stories vs who can only vote
- **Trigger**: Automatic on room creation/joining
- **Progression**: Create room → Become facilitator → Others join → Become participants → See role-specific UI
- **Success criteria**: Facilitators see reveal/reset buttons, participants see only voting interface

### Fibonacci Voting Cards
- **Functionality**: Present clickable cards with values 1, 2, 3, 5, 8, 13, 21, ?, ☕
- **Purpose**: Standardized estimation scale with options for uncertainty and breaks
- **Trigger**: User clicks on any voting card
- **Progression**: View cards → Click preferred estimate → Card highlights → Vote recorded → Wait for others
- **Success criteria**: Selected card is visually distinct and vote is transmitted to all participants

### Real-time Vote Display
- **Functionality**: Show participant names with vote status (voted/not voted) and revealed values
- **Purpose**: Track voting progress and display results transparently
- **Trigger**: Automatic when participants join or vote
- **Progression**: Participant joins → Name appears → Votes → Status updates → Facilitator reveals → Values shown
- **Success criteria**: All participants see synchronized voting status and results

### Vote Reveal/Reset
- **Functionality**: Facilitator controls when votes are revealed and can reset for new stories
- **Purpose**: Manages the estimation flow and prevents bias from early vote disclosure
- **Trigger**: Facilitator clicks "Reveal Votes" or "Reset Votes" buttons
- **Progression**: All vote → Facilitator reveals → Discuss results → Reset → Start new story
- **Success criteria**: Votes remain hidden until reveal, reset clears all votes

### Story Management
- **Functionality**: Add user stories with titles for estimation
- **Purpose**: Provides context for what is being estimated
- **Trigger**: Facilitator enters story title and clicks "Add Story"
- **Progression**: Enter story → Add to queue → Select for estimation → Vote → Move to next
- **Success criteria**: Stories are displayed to all participants with clear current story indication

## Edge Case Handling

- **Empty Room**: Display helpful onboarding message with clear next steps for lone users
- **Disconnection**: Gracefully handle participant disconnects without breaking room state
- **Invalid Room Code**: Show clear error message and suggest creating new room
- **Facilitator Leaves**: Automatically promote longest-participating member to facilitator
- **Duplicate Names**: Append numbers to duplicate participant names (e.g., "John", "John 2")

## Design Direction

The design should feel professional and focused like a physical Planning Poker session - clean card-based interface with clear visual hierarchy that keeps teams engaged and eliminates distractions during estimation discussions.

## Color Selection

Complementary (opposite colors) - Using blue and warm orange to create professional contrast with energetic accents that maintain focus without being overwhelming.

- **Primary Color**: Deep Blue (oklch(0.45 0.15 240)) - Communicates trust and professionalism for core interface elements
- **Secondary Colors**: Light Gray (oklch(0.96 0.01 240)) for backgrounds and Charcoal (oklch(0.25 0.02 240)) for text
- **Accent Color**: Warm Orange (oklch(0.70 0.15 40)) - Attention-grabbing highlight for voting cards and CTAs
- **Foreground/Background Pairings**: 
  - Background (White oklch(1 0 0)): Charcoal text (oklch(0.25 0.02 240)) - Ratio 16.8:1 ✓
  - Card (Light Gray oklch(0.96 0.01 240)): Charcoal text (oklch(0.25 0.02 240)) - Ratio 15.2:1 ✓  
  - Primary (Deep Blue oklch(0.45 0.15 240)): White text (oklch(1 0 0)) - Ratio 9.1:1 ✓
  - Accent (Warm Orange oklch(0.70 0.15 40)): Charcoal text (oklch(0.25 0.02 240)) - Ratio 5.8:1 ✓

## Font Selection

Typography should convey clarity and accessibility with excellent readability for both card numbers and participant names, using Inter for its modern professionalism and optimal screen rendering.

- **Typographic Hierarchy**: 
  - H1 (Room Title): Inter Bold/32px/tight letter spacing
  - H2 (Section Headers): Inter SemiBold/24px/normal spacing  
  - Body (Participant Names): Inter Medium/16px/relaxed spacing
  - Cards (Vote Values): Inter Bold/20px/wide letter spacing
  - Small (Room Code): Inter Regular/14px/normal spacing

## Animations

Subtle functionality-focused animations that provide immediate feedback for card selection and vote reveals while maintaining professional tone appropriate for business meetings.

- **Purposeful Meaning**: Quick spring animations communicate responsive interaction and state changes without feeling playful
- **Hierarchy of Movement**: Vote card selections receive immediate hover/click feedback, vote reveals use coordinated timing to build anticipation

## Component Selection

- **Components**: Cards for voting interface, Badge for participant status, Button for facilitator actions, Input for room codes and stories, Separator for section division
- **Customizations**: Custom voting card component with hover states and selection indicators, participant list with status icons
- **States**: Cards (default/hover/selected), Buttons (default/hover/disabled), Inputs (focus/error), Badges (voted/not-voted)
- **Icon Selection**: Users for participants, Eye for reveal, RotateCcw for reset, Plus for add story
- **Spacing**: Consistent 4-unit (16px) spacing for major sections, 2-unit (8px) for related elements, 6-unit (24px) for card grid gaps
- **Mobile**: Single column layout with larger touch targets, collapsible participant list, prominent voting cards optimized for thumb interaction