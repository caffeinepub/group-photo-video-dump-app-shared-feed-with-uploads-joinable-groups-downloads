import { useState } from 'react';
import AppLayout from '../components/Layout/AppLayout';
import { useGetUserGroups, useCreateGroup, useJoinGroup } from '../hooks/useQueries';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { Users, Plus, LogIn as JoinIcon, Copy, Check } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';

interface GroupsPageProps {
  onNavigateToFeed: (groupId: string) => void;
  onNavigateToLanding: () => void;
}

export default function GroupsPage({ onNavigateToFeed, onNavigateToLanding }: GroupsPageProps) {
  const { data: groups, isLoading } = useGetUserGroups();
  const createGroup = useCreateGroup();
  const joinGroup = useJoinGroup();

  const [newGroupName, setNewGroupName] = useState('');
  const [joinGroupId, setJoinGroupId] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [copiedGroupId, setCopiedGroupId] = useState<string | null>(null);

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroupName.trim()) {
      toast.error('Please enter a group name');
      return;
    }

    try {
      await createGroup.mutateAsync(newGroupName.trim());
      toast.success('Group created successfully!');
      setNewGroupName('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create group');
    }
  };

  const handleJoinGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinGroupId.trim() || !joinCode.trim()) {
      toast.error('Please enter both group ID and join code');
      return;
    }

    try {
      await joinGroup.mutateAsync({ groupId: joinGroupId.trim(), joinCode: joinCode.trim() });
      toast.success('Successfully joined the group!');
      setJoinGroupId('');
      setJoinCode('');
    } catch (error: any) {
      toast.error(error.message || 'Failed to join group');
    }
  };

  const copyToClipboard = (text: string, groupId: string) => {
    navigator.clipboard.writeText(text);
    setCopiedGroupId(groupId);
    toast.success('Copied to clipboard!');
    setTimeout(() => setCopiedGroupId(null), 2000);
  };

  return (
    <AppLayout>
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">My Groups</h1>
              <p className="text-muted-foreground mt-1">Create or join groups to share memories</p>
            </div>
            <Button variant="ghost" onClick={onNavigateToLanding}>
              Back to Home
            </Button>
          </div>

          {/* Create/Join Tabs */}
          <Tabs defaultValue="create" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="create">
                <Plus className="h-4 w-4 mr-2" />
                Create Group
              </TabsTrigger>
              <TabsTrigger value="join">
                <JoinIcon className="h-4 w-4 mr-2" />
                Join Group
              </TabsTrigger>
            </TabsList>

            <TabsContent value="create">
              <Card>
                <CardHeader>
                  <CardTitle>Create a New Group</CardTitle>
                  <CardDescription>
                    Start a new group for your event and invite others with a join code
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleCreateGroup} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="groupName">Group Name</Label>
                      <Input
                        id="groupName"
                        placeholder="e.g., Smith Family Reunion 2026"
                        value={newGroupName}
                        onChange={(e) => setNewGroupName(e.target.value)}
                      />
                    </div>
                    <Button type="submit" disabled={createGroup.isPending} className="w-full">
                      {createGroup.isPending ? 'Creating...' : 'Create Group'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="join">
              <Card>
                <CardHeader>
                  <CardTitle>Join an Existing Group</CardTitle>
                  <CardDescription>
                    Enter the group ID and join code shared with you
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleJoinGroup} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="joinGroupId">Group ID</Label>
                      <Input
                        id="joinGroupId"
                        placeholder="Paste group ID here"
                        value={joinGroupId}
                        onChange={(e) => setJoinGroupId(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="joinCode">Join Code</Label>
                      <Input
                        id="joinCode"
                        placeholder="Paste join code here"
                        value={joinCode}
                        onChange={(e) => setJoinCode(e.target.value)}
                      />
                    </div>
                    <Button type="submit" disabled={joinGroup.isPending} className="w-full">
                      {joinGroup.isPending ? 'Joining...' : 'Join Group'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>

          {/* Groups List */}
          <div className="space-y-4">
            <h2 className="text-2xl font-semibold text-foreground">Your Groups</h2>
            {isLoading ? (
              <div className="text-center py-12 text-muted-foreground">Loading groups...</div>
            ) : groups && groups.length > 0 ? (
              <div className="grid gap-4">
                {groups.map((group) => (
                  <Card key={group.id} className="hover:shadow-md transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="space-y-1 flex-1">
                          <CardTitle className="flex items-center gap-2">
                            <Users className="h-5 w-5 text-primary" />
                            {group.name}
                          </CardTitle>
                          <CardDescription>
                            Created {formatDistanceToNow(Number(group.createdTime) / 1000000, { addSuffix: true })}
                          </CardDescription>
                        </div>
                        <Button onClick={() => onNavigateToFeed(group.id)}>
                          Open Group
                        </Button>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">Group ID (share with others)</Label>
                        <div className="flex gap-2">
                          <Input
                            value={group.id}
                            readOnly
                            className="font-mono text-sm"
                          />
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => copyToClipboard(group.id, group.id)}
                          >
                            {copiedGroupId === group.id ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label className="text-xs text-muted-foreground">Join Code (share with others)</Label>
                        <div className="flex gap-2">
                          <Input
                            value={group.joinCode}
                            readOnly
                            className="font-mono text-sm"
                          />
                          <Button
                            variant="outline"
                            size="icon"
                            onClick={() => copyToClipboard(group.joinCode, group.joinCode)}
                          >
                            {copiedGroupId === group.joinCode ? (
                              <Check className="h-4 w-4" />
                            ) : (
                              <Copy className="h-4 w-4" />
                            )}
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <Card>
                <CardContent className="py-12 text-center">
                  <Users className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                  <p className="text-muted-foreground">
                    You haven't created or joined any groups yet. Create your first group or join an existing one to get started!
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
