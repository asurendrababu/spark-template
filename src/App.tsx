import { useState } from 'react'
import { useKV } from '@github/spark/hooks'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Separator } from '@/components/ui/separator'
import { Badge } from '@/components/ui/badge'
import { Plus, Eye, RotateCcw, Users, Copy } from '@phosphor-icons/react'
import { toast } from 'sonner'

interface Participant {
  id: string
  name: string
  vote?: string
  isConnected: boolean
}

interface Story {
  id: string
  title: string
}

interface Room {
  id: string
  facilitatorId: string
  participants: Record<string, Participant>
  currentStory?: Story
  stories: Story[]
  votesRevealed: boolean
  createdAt: number
}

const VOTING_CARDS = ['1', '2', '3', '5', '8', '13', '21', '?', '☕']

function generateRoomCode(): string {
  return Math.random().toString(36).substring(2, 8).toUpperCase()
}

function generateUserId(): string {
  return Math.random().toString(36).substring(2, 15)
}

function App() {
  const [currentView, setCurrentView] = useState<'home' | 'room'>('home')
  const [roomCode, setRoomCode] = useState('')
  const [userName, setUserName] = useState('')
  const [joinRoomCode, setJoinRoomCode] = useState('')
  const [newStoryTitle, setNewStoryTitle] = useState('')
  const [userId] = useState(() => generateUserId())
  
  const [rooms, setRooms] = useKV('planning-poker-rooms', {} as Record<string, Room>)
  const [currentRoomId, setCurrentRoomId] = useState<string | null>(null)

  const currentRoom = currentRoomId ? rooms[currentRoomId] : null
  const isCurrentUser = (participantId: string) => participantId === userId
  const isFacilitator = currentRoom?.facilitatorId === userId
  const currentParticipant = currentRoom?.participants[userId]

  const createRoom = () => {
    if (!userName.trim()) {
      toast.error('Please enter your name')
      return
    }

    const code = generateRoomCode()
    const newRoom: Room = {
      id: code,
      facilitatorId: userId,
      participants: {
        [userId]: {
          id: userId,
          name: userName.trim(),
          isConnected: true
        }
      },
      stories: [],
      votesRevealed: false,
      createdAt: Date.now()
    }

    setRooms(currentRooms => ({
      ...currentRooms,
      [code]: newRoom
    }))
    
    setRoomCode(code)
    setCurrentRoomId(code)
    setCurrentView('room')
    toast.success('Room created successfully!')
  }

  const joinRoom = () => {
    if (!userName.trim()) {
      toast.error('Please enter your name')
      return
    }
    
    if (!joinRoomCode.trim()) {
      toast.error('Please enter a room code')
      return
    }

    const code = joinRoomCode.trim().toUpperCase()
    const room = rooms[code]
    
    if (!room) {
      toast.error('Room not found')
      return
    }

    const existingNames = Object.values(room.participants).map(p => p.name)
    let finalName = userName.trim()
    let counter = 2
    while (existingNames.includes(finalName)) {
      finalName = `${userName.trim()} ${counter}`
      counter++
    }

    const updatedRoom = {
      ...room,
      participants: {
        ...room.participants,
        [userId]: {
          id: userId,
          name: finalName,
          isConnected: true
        }
      }
    }

    setRooms(currentRooms => ({
      ...currentRooms,
      [code]: updatedRoom
    }))
    
    setRoomCode(code)
    setCurrentRoomId(code)
    setCurrentView('room')
    toast.success('Joined room successfully!')
  }

  const vote = (value: string) => {
    if (!currentRoom || !currentParticipant || !currentRoom.currentStory) return

    const updatedRoom = {
      ...currentRoom,
      participants: {
        ...currentRoom.participants,
        [userId]: {
          ...currentParticipant,
          vote: value
        }
      }
    }

    setRooms(currentRooms => ({
      ...currentRooms,
      [currentRoom.id]: updatedRoom
    }))
  }

  const revealVotes = () => {
    if (!currentRoom || !isFacilitator) return

    const updatedRoom = {
      ...currentRoom,
      votesRevealed: true
    }

    setRooms(currentRooms => ({
      ...currentRooms,
      [currentRoom.id]: updatedRoom
    }))
  }

  const resetVotes = () => {
    if (!currentRoom || !isFacilitator) return

    const updatedRoom = {
      ...currentRoom,
      participants: Object.fromEntries(
        Object.entries(currentRoom.participants).map(([id, participant]) => [
          id,
          { ...participant, vote: undefined }
        ])
      ),
      votesRevealed: false
    }

    setRooms(currentRooms => ({
      ...currentRooms,
      [currentRoom.id]: updatedRoom
    }))
  }

  const addStory = () => {
    if (!currentRoom || !isFacilitator || !newStoryTitle.trim()) return

    const story: Story = {
      id: Date.now().toString(),
      title: newStoryTitle.trim()
    }

    const updatedRoom = {
      ...currentRoom,
      stories: [...currentRoom.stories, story],
      currentStory: currentRoom.currentStory || story
    }

    setRooms(currentRooms => ({
      ...currentRooms,
      [currentRoom.id]: updatedRoom
    }))
    
    setNewStoryTitle('')
    toast.success('Story added!')
  }

  const selectStory = (story: Story) => {
    if (!currentRoom || !isFacilitator) return

    const updatedRoom = {
      ...currentRoom,
      currentStory: story,
      participants: Object.fromEntries(
        Object.entries(currentRoom.participants).map(([id, participant]) => [
          id,
          { ...participant, vote: undefined }
        ])
      ),
      votesRevealed: false
    }

    setRooms(currentRooms => ({
      ...currentRooms,
      [currentRoom.id]: updatedRoom
    }))
  }

  const copyRoomCode = () => {
    navigator.clipboard.writeText(roomCode)
    toast.success('Room code copied!')
  }

  const leaveRoom = () => {
    setCurrentView('home')
    setCurrentRoomId(null)
    setRoomCode('')
    setJoinRoomCode('')
  }

  const participants = currentRoom ? Object.values(currentRoom.participants) : []
  const allVoted = participants.length > 0 && participants.every(p => p.vote !== undefined)
  const voteCount = participants.filter(p => p.vote !== undefined).length

  const getVoteStats = () => {
    if (!currentRoom?.votesRevealed) return null
    
    const votes = participants.map(p => p.vote).filter(Boolean)
    const voteFrequency = votes.reduce((acc, vote) => {
      acc[vote!] = (acc[vote!] || 0) + 1
      return acc
    }, {} as Record<string, number>)
    
    const numericVotes = votes.filter(v => !isNaN(Number(v))).map(Number).sort((a, b) => a - b)
    const hasConsensus = Object.keys(voteFrequency).length === 1
    
    return {
      frequency: voteFrequency,
      average: numericVotes.length > 0 ? numericVotes.reduce((a, b) => a + b, 0) / numericVotes.length : null,
      min: numericVotes[0] || null,
      max: numericVotes[numericVotes.length - 1] || null,
      hasConsensus
    }
  }

  const voteStats = getVoteStats()

  if (currentView === 'home') {
    return (
      <div className="min-h-screen bg-background font-['Inter'] flex items-center justify-center p-4">
        <div className="max-w-md w-full space-y-6">
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-bold tracking-tight">Story Pointing</h1>
            <p className="text-muted-foreground">Planning Poker for Agile Teams</p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Join Session</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Input
                placeholder="Your name"
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
              />
              
              <div className="space-y-3">
                <Button onClick={createRoom} className="w-full" size="lg">
                  Create New Room
                </Button>
                
                <div className="relative">
                  <Separator />
                  <span className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-background px-2 text-sm text-muted-foreground">
                    or
                  </span>
                </div>
                
                <div className="flex gap-2">
                  <Input
                    placeholder="Room code"
                    value={joinRoomCode}
                    onChange={(e) => setJoinRoomCode(e.target.value.toUpperCase())}
                  />
                  <Button onClick={joinRoom} variant="outline">
                    Join
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background font-['Inter'] p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Room {roomCode}</h1>
            <p className="text-muted-foreground">
              {isFacilitator ? 'Facilitator' : 'Participant'} • {participants.length} participants
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={copyRoomCode}>
              <Copy className="w-4 h-4 mr-2" />
              Copy Code
            </Button>
            <Button variant="outline" size="sm" onClick={leaveRoom}>
              Leave Room
            </Button>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {currentRoom?.currentStory ? (
              <Card>
                <CardHeader>
                  <CardTitle>Current Story</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-lg">{currentRoom.currentStory.title}</p>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="pt-6">
                  <div className="text-center py-8 text-muted-foreground">
                    <p className="text-lg">No story selected</p>
                    <p className="text-sm">
                      {isFacilitator 
                        ? 'Add a story to begin estimation'
                        : 'Waiting for facilitator to select a story'
                      }
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Select Your Estimate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
                  {VOTING_CARDS.map((card) => (
                    <button
                      key={card}
                      onClick={() => vote(card)}
                      disabled={!currentRoom?.currentStory}
                      className={`voting-card ${
                        currentParticipant?.vote === card ? 'selected' : 'unselected'
                      } ${!currentRoom?.currentStory ? 'opacity-50 cursor-not-allowed hover:scale-100' : ''}`}
                    >
                      {card}
                    </button>
                  ))}
                </div>
                {!currentRoom?.currentStory && (
                  <p className="text-sm text-muted-foreground text-center mt-3">
                    Select a story to begin voting
                  </p>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  Participants ({voteCount}/{participants.length} voted)
                </CardTitle>
                {isFacilitator && (
                  <div className="flex gap-2">
                    <Button
                      onClick={revealVotes}
                      disabled={!allVoted || currentRoom?.votesRevealed}
                      size="sm"
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      Reveal
                    </Button>
                    <Button onClick={resetVotes} variant="outline" size="sm">
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Reset
                    </Button>
                  </div>
                )}
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {participants.map((participant) => (
                    <div
                      key={participant.id}
                      className={`flex items-center justify-between p-3 rounded-lg border ${
                        isCurrentUser(participant.id) ? 'bg-accent/10 border-accent' : 'bg-card'
                      }`}
                    >
                      <span className="font-medium">{participant.name}</span>
                      <div className="flex items-center gap-2">
                        {participant.vote ? (
                          <>
                            <Badge variant="default">Voted</Badge>
                            {currentRoom?.votesRevealed && (
                              <span className="text-lg font-bold w-8 text-center">
                                {participant.vote}
                              </span>
                            )}
                          </>
                        ) : (
                          <Badge variant="outline">Waiting</Badge>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
                
                {voteStats && (
                  <div className="mt-4 p-4 bg-muted rounded-lg">
                    <h4 className="font-semibold mb-2">
                      {voteStats.hasConsensus ? '🎉 Consensus reached!' : 'Vote Summary'}
                    </h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      {voteStats.average && (
                        <div>
                          <span className="text-muted-foreground">Average:</span>
                          <span className="ml-2 font-medium">{voteStats.average.toFixed(1)}</span>
                        </div>
                      )}
                      {voteStats.min !== null && voteStats.max !== null && (
                        <div>
                          <span className="text-muted-foreground">Range:</span>
                          <span className="ml-2 font-medium">{voteStats.min} - {voteStats.max}</span>
                        </div>
                      )}
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {Object.entries(voteStats.frequency).map(([vote, count]) => (
                        <Badge key={vote} variant="outline">
                          {vote}: {count}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            {isFacilitator && (
              <Card>
                <CardHeader>
                  <CardTitle>Add Story</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Input
                    placeholder="User story title"
                    value={newStoryTitle}
                    onChange={(e) => setNewStoryTitle(e.target.value)}
                    onKeyDown={(e) => e.key === 'Enter' && addStory()}
                  />
                  <Button onClick={addStory} className="w-full" disabled={!newStoryTitle.trim()}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Story
                  </Button>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardHeader>
                <CardTitle>Stories ({currentRoom?.stories.length || 0})</CardTitle>
              </CardHeader>
              <CardContent>
                {currentRoom?.stories.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4">
                    {isFacilitator ? 'Add your first story to begin' : 'Waiting for stories...'}
                  </p>
                ) : (
                  <div className="space-y-2">
                    {currentRoom?.stories.map((story) => (
                      <button
                        key={story.id}
                        onClick={() => isFacilitator && selectStory(story)}
                        className={`w-full text-left p-3 rounded-lg border transition-colors ${
                          currentRoom?.currentStory?.id === story.id
                            ? 'bg-accent text-accent-foreground border-accent'
                            : 'bg-card hover:bg-muted border-border'
                        } ${isFacilitator ? 'cursor-pointer' : 'cursor-default'}`}
                      >
                        {story.title}
                      </button>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App