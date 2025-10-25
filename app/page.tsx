"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Progress } from "@/components/ui/progress"
import { AlertCircle, Users, Vote, BarChart3, UserPlus } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface Candidate {
  id: string
  name: string
  position: string
  description: string
  votes: number
  image?: string
}

interface Voter {
  id: string
  name: string
  email: string
  hasVoted: boolean
  votedFor: string[]
}

export default function ClubElectionsSystem() {
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [voters, setVoters] = useState<Voter[]>([])
  const [currentVoter, setCurrentVoter] = useState<Voter | null>(null)
  const [newCandidate, setNewCandidate] = useState({ name: "", position: "", description: "" })
  const [voterLogin, setVoterLogin] = useState({ name: "", email: "" })
  const [activeTab, setActiveTab] = useState("login")
  const [alert, setAlert] = useState<{ type: "success" | "error"; message: string } | null>(null)

  // Load data from localStorage on component mount
  useEffect(() => {
    const savedCandidates = localStorage.getItem("clubElectionsCandidates")
    const savedVoters = localStorage.getItem("clubElectionsVoters")

    if (savedCandidates) {
      setCandidates(JSON.parse(savedCandidates))
    } else {
      // Initialize with sample candidates
      const sampleCandidates: Candidate[] = [
        {
          id: "C223190",
          name: "Ahammed Shorif",
          position: "General Secretary",
          description: "Experienced leader with vision for club growth",
          votes: 0,
        },
        {
          id: "C223194",
          name: "Tanvir Ahamed",
          position: "General Secretary",
          description: "Fresh ideas and innovative approaches",
          votes: 0,
        },
        {
          id: "C223191",
          name: "Anserul Haque",
          position: "Assistant General Secretary",
          description: "Fresh ideas and innovative approaches",
          votes: 0,
        },
        {
          id: "C223161",
          name: "Samiul Hasan",
          position: "Assistant General Secretary",
          description: "Fresh ideas and innovative approaches",
          votes: 0,
        },
        
      ]
      setCandidates(sampleCandidates)
      localStorage.setItem("clubElectionsCandidates", JSON.stringify(sampleCandidates))
    }

    if (savedVoters) {
      setVoters(JSON.parse(savedVoters))
    }
  }, [])

  // Save to localStorage whenever data changes
  useEffect(() => {
    localStorage.setItem("clubElectionsCandidates", JSON.stringify(candidates))
  }, [candidates])

  useEffect(() => {
    localStorage.setItem("clubElectionsVoters", JSON.stringify(voters))
  }, [voters])

  const showAlert = (type: "success" | "error", message: string) => {
    setAlert({ type, message })
    setTimeout(() => setAlert(null), 3000)
  }

  const handleVoterLogin = () => {
    if (!voterLogin.name || !voterLogin.email) {
      showAlert("error", "Please enter both name and email")
      return
    }

    let voter = voters.find((v) => v.email === voterLogin.email)

    if (!voter) {
      voter = {
        id: Date.now().toString(),
        name: voterLogin.name,
        email: voterLogin.email,
        hasVoted: false,
        votedFor: [],
      }
      setVoters([...voters, voter])
    }

    setCurrentVoter(voter)
    setActiveTab("vote")
    showAlert("success", `Welcome, ${voter.name}!`)
  }

  const handleVote = (candidateId: string) => {
    if (!currentVoter) return

    if (currentVoter.hasVoted) {
      showAlert("error", "You have already voted!")
      return
    }

    const candidate = candidates.find((c) => c.id === candidateId)
    if (!candidate) return

    // Check if voter already voted for this position
    const existingVoteForPosition = currentVoter.votedFor.find((votedId) => {
      const votedCandidate = candidates.find((c) => c.id === votedId)
      return votedCandidate?.position === candidate.position
    })

    if (existingVoteForPosition) {
      showAlert("error", `You have already voted for ${candidate.position}`)
      return
    }

    // Update candidate votes
    setCandidates((prev) => prev.map((c) => (c.id === candidateId ? { ...c, votes: c.votes + 1 } : c)))

    // Update voter status
    const updatedVoter = {
      ...currentVoter,
      votedFor: [...currentVoter.votedFor, candidateId],
    }

    setVoters((prev) => prev.map((v) => (v.id === currentVoter.id ? updatedVoter : v)))

    setCurrentVoter(updatedVoter)
    showAlert("success", `Vote cast for ${candidate.name}!`)
  }

  const handleAddCandidate = () => {
    if (!newCandidate.name || !newCandidate.position) {
      showAlert("error", "Please fill in all required fields")
      return
    }

    const candidate: Candidate = {
      id: Date.now().toString(),
      name: newCandidate.name,
      position: newCandidate.position,
      description: newCandidate.description,
      votes: 0,
    }

    setCandidates([...candidates, candidate])
    setNewCandidate({ name: "", position: "", description: "" })
    showAlert("success", "Candidate added successfully!")
  }

  const getPositions = () => {
    return [...new Set(candidates.map((c) => c.position))]
  }

  const getCandidatesByPosition = (position: string) => {
    return candidates.filter((c) => c.position === position)
  }

  const getTotalVotes = () => {
    return candidates.reduce((total, candidate) => total + candidate.votes, 0)
  }

  const hasVotedForPosition = (position: string) => {
    if (!currentVoter) return false
    return currentVoter.votedFor.some((votedId) => {
      const candidate = candidates.find((c) => c.id === votedId)
      return candidate?.position === position
    })
  }

  const logout = () => {
    setCurrentVoter(null)
    setActiveTab("login")
    setVoterLogin({ name: "", email: "" })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Computer Club Voting</h1>
          <p className="text-gray-600">Cast your vote for the future leaders of our computer club</p>
        </div>

        {alert && (
          <Alert className={`mb-4 ${alert.type === "success" ? "border-green-500" : "border-red-500"}`}>
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{alert.message}</AlertDescription>
          </Alert>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="login" className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              Login
            </TabsTrigger>
            <TabsTrigger value="vote" disabled={!currentVoter} className="flex items-center gap-2">
              <Vote className="w-4 h-4" />
              Vote
            </TabsTrigger>
            <TabsTrigger value="results" className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4" />
              Results
            </TabsTrigger>
            <TabsTrigger value="admin" className="flex items-center gap-2">
              <UserPlus className="w-4 h-4" />
              Admin
            </TabsTrigger>
          </TabsList>

          <TabsContent value="login" className="space-y-4">
            <Card className="max-w-md mx-auto">
              <CardHeader>
                <CardTitle>Voter Login</CardTitle>
                <CardDescription>Enter your details to participate in the election</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="voterName">Full Name</Label>
                  <Input
                    id="voterName"
                    value={voterLogin.name}
                    onChange={(e) => setVoterLogin({ ...voterLogin, name: e.target.value })}
                    placeholder="Enter your full name"
                  />
                </div>
                <div>
                  <Label htmlFor="voterEmail">Email</Label>
                  <Input
                    id="voterEmail"
                    type="email"
                    value={voterLogin.email}
                    onChange={(e) => setVoterLogin({ ...voterLogin, email: e.target.value })}
                    placeholder="Enter your email"
                  />
                </div>
                <Button onClick={handleVoterLogin} className="w-full">
                  Login to Vote
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="vote" className="space-y-6">
            {currentVoter && (
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-2xl font-bold">Welcome, {currentVoter.name}</h2>
                  <p className="text-gray-600">Select your preferred candidates for each position</p>
                </div>
                <Button variant="outline" onClick={logout}>
                  Logout
                </Button>
              </div>
            )}

            {getPositions().map((position) => (
              <Card key={position}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    {position}
                    {hasVotedForPosition(position) && <Badge variant="secondary">Voted</Badge>}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                    {getCandidatesByPosition(position).map((candidate) => (
                      <Card key={candidate.id} className="border-2 hover:border-blue-300 transition-colors">
                        <CardContent className="p-4">
                          <div className="flex items-center space-x-3 mb-3">
                            <Avatar>
                              <AvatarImage src={candidate.image || "/placeholder.svg"} />
                              <AvatarFallback>
                                {candidate.name
                                  .split(" ")
                                  .map((n) => n[0])
                                  .join("")}
                              </AvatarFallback>
                            </Avatar>
                            <div>
                              <h3 className="font-semibold">{candidate.name}</h3>
                              <p className="text-sm text-gray-600">{candidate.position}</p>
                            </div>
                          </div>
                          <p className="text-sm text-gray-700 mb-3">{candidate.description}</p>
                          <Button
                            onClick={() => handleVote(candidate.id)}
                            disabled={hasVotedForPosition(position)}
                            className="w-full"
                            variant={hasVotedForPosition(position) ? "secondary" : "default"}
                          >
                            {hasVotedForPosition(position) ? "Voted" : "Vote"}
                          </Button>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="results" className="space-y-6">
            <div className="text-center mb-6">
              <h2 className="text-2xl font-bold mb-2">Election Results</h2>
              <p className="text-gray-600">Total Votes Cast: {getTotalVotes()}</p>
            </div>

            {getPositions().map((position) => (
              <Card key={position}>
                <CardHeader>
                  <CardTitle>{position}</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {getCandidatesByPosition(position)
                      .sort((a, b) => b.votes - a.votes)
                      .map((candidate) => {
                        const totalPositionVotes = getCandidatesByPosition(position).reduce(
                          (sum, c) => sum + c.votes,
                          0,
                        )
                        const percentage = totalPositionVotes > 0 ? (candidate.votes / totalPositionVotes) * 100 : 0

                        return (
                          <div key={candidate.id} className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="font-medium">{candidate.name}</span>
                              <span className="text-sm text-gray-600">
                                {candidate.votes} votes ({percentage.toFixed(1)}%)
                              </span>
                            </div>
                            <Progress value={percentage} className="h-2" />
                          </div>
                        )
                      })}
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          <TabsContent value="admin" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Add New Candidate</CardTitle>
                <CardDescription>Register a new candidate for the election</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="candidateName">Candidate Name</Label>
                  <Input
                    id="candidateName"
                    value={newCandidate.name}
                    onChange={(e) => setNewCandidate({ ...newCandidate, name: e.target.value })}
                    placeholder="Enter candidate name"
                  />
                </div>
                <div>
                  <Label htmlFor="candidatePosition">Position</Label>
                  <Input
                    id="candidatePosition"
                    value={newCandidate.position}
                    onChange={(e) => setNewCandidate({ ...newCandidate, position: e.target.value })}
                    placeholder="General Secretary or Assistant General Secretary"
                  />
                </div>
                <div>
                  <Label htmlFor="candidateDescription">Description</Label>
                  <Input
                    id="candidateDescription"
                    value={newCandidate.description}
                    onChange={(e) => setNewCandidate({ ...newCandidate, description: e.target.value })}
                    placeholder="Brief description of the candidate"
                  />
                </div>
                <Button onClick={handleAddCandidate}>Add Candidate</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Election Statistics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="text-2xl font-bold text-blue-600">{candidates.length}</div>
                    <div className="text-sm text-gray-600">Total Candidates</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-green-600">{voters.length}</div>
                    <div className="text-sm text-gray-600">Registered Voters</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-purple-600">
                      {voters.filter((v) => v.votedFor.length > 0).length}
                    </div>
                    <div className="text-sm text-gray-600">Voters Participated</div>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-orange-600">{getTotalVotes()}</div>
                    <div className="text-sm text-gray-600">Total Votes</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
