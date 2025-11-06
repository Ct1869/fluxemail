import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarSeparator,
  SidebarTrigger,
} from '@/components/ui/sidebar';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { api } from '@/lib/api';
import type { BackendConnection, BackendEmail, BackendUser } from '@/types/backend';
import {
  Search,
  RefreshCw,
  Sparkles,
  Star,
  Inbox,
  Archive,
  Send,
  Trash2,
  LogOut,
} from 'lucide-react';
import { format } from 'date-fns';

type AuthStatus = 'idle' | 'initializing' | 'refreshing';

const TOKEN_STORAGE_KEY = 'flux-email:token';

function LoginView({ onSuccess }: { onSuccess: (token: string, user: BackendUser) => void }) {
  const [email, setEmail] = useState('demo@flux.email');
  const [password, setPassword] = useState('fluxpass');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const result = await api.login(email, password);
      onSuccess(result.token, result.user);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background to-muted">
      <Card className="w-full max-w-md shadow-xl">
        <CardHeader className="space-y-1">
          <div className="flex items-center gap-2 text-primary">
            <Sparkles className="h-6 w-6" />
            <span className="text-sm uppercase tracking-[0.3em] text-muted-foreground">Flux</span>
          </div>
          <CardTitle className="text-2xl font-semibold">Sign in to Flux Email</CardTitle>
          <CardDescription>
            Use the demo credentials to explore the unified inbox experience.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground" htmlFor="email">
                Email
              </label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
                autoComplete="email"
              />
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground" htmlFor="password">
                Password
              </label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                autoComplete="current-password"
              />
            </div>
            {error ? <p className="text-sm text-destructive">{error}</p> : null}
            <Button type="submit" className="w-full" disabled={submitting}>
              {submitting ? 'Signing in…' : 'Continue'}
            </Button>
          </form>
          <p className="mt-4 text-xs text-muted-foreground">
            Demo accounts:
            <br />
            demo@flux.email / fluxpass
            <br />
            team@flux.email / fluxteam
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export function App() {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem(TOKEN_STORAGE_KEY));
  const [user, setUser] = useState<BackendUser | null>(null);
  const [connections, setConnections] = useState<BackendConnection[]>([]);
  const [emails, setEmails] = useState<BackendEmail[]>([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<AuthStatus>('idle');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [selectedEmailId, setSelectedEmailId] = useState<string | null>(null);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
    setConnections([]);
    setEmails([]);
    setSelectedEmailId(null);
    localStorage.removeItem(TOKEN_STORAGE_KEY);
  }, []);

  const hydrateData = useCallback(
    async (authToken: string, mode: AuthStatus) => {
      if (!authToken) return;
      setStatus(mode);
      setErrorMessage(null);
      try {
        const [me, inbox] = await Promise.all([api.me(authToken), api.inbox(authToken, 15)]);
        setUser(me);
        setConnections(inbox.connections);
        setEmails(inbox.emails);
        setSelectedEmailId((current) => {
          if (!inbox.emails.length) return null;
          const currentExists = current && inbox.emails.some((email) => email.id === current);
          return currentExists ? current : inbox.emails[0]?.id ?? null;
        });
      } catch (err) {
        const message = err instanceof Error ? err.message : 'Unable to fetch inbox.';
        setErrorMessage(message);
        logout();
      } finally {
        setStatus('idle');
      }
    },
    [logout],
  );

  useEffect(() => {
    if (token) {
      void hydrateData(token, 'initializing');
    }
  }, [token, hydrateData]);

  const handleLoginSuccess = (newToken: string, nextUser: BackendUser) => {
    setToken(newToken);
    setUser(nextUser);
    localStorage.setItem(TOKEN_STORAGE_KEY, newToken);
    void hydrateData(newToken, 'initializing');
  };

  const filteredEmails = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return emails;
    return emails.filter((email) => {
      return (
        email.subject.toLowerCase().includes(term) ||
        email.fromName.toLowerCase().includes(term) ||
        email.fromEmail.toLowerCase().includes(term) ||
        email.snippet.toLowerCase().includes(term)
      );
    });
  }, [emails, search]);

  const inboxCount = emails.length;
  const starredCount = emails.filter((email) => email.isStarred).length;

  const navItems = useMemo(
    () => [
      { id: 'inbox', label: 'Inbox', icon: Inbox, badge: inboxCount },
      { id: 'starred', label: 'Starred', icon: Star, badge: starredCount },
      { id: 'sent', label: 'Sent', icon: Send },
      { id: 'archive', label: 'Archive', icon: Archive },
      { id: 'trash', label: 'Trash', icon: Trash2 },
    ],
    [inboxCount, starredCount],
  );

  const selectedEmail = useMemo(() => {
    if (!selectedEmailId) return null;
    return emails.find((email) => email.id === selectedEmailId) ?? null;
  }, [emails, selectedEmailId]);

  const refreshing = status === 'refreshing';
  const initializing = status === 'initializing';

  const handleRefresh = async () => {
    if (!token) return;
    await hydrateData(token, 'refreshing');
  };

  if (!token) {
    return <LoginView onSuccess={handleLoginSuccess} />;
  }

  if (initializing && !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background text-muted-foreground">
        Loading your inbox…
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <Sidebar variant="sidebar" collapsible="icon" className="border-r border-border">
        <SidebarHeader className="px-4 pb-4 pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="h-6 w-6 text-primary" />
              <div>
                <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">Flux</p>
                <p className="text-lg font-semibold">Unified Inbox</p>
              </div>
            </div>
            <SidebarTrigger />
          </div>
          <Button className="mt-4 w-full" size="sm" disabled>
            Compose
          </Button>
        </SidebarHeader>
        <SidebarContent className="px-2">
          <SidebarGroup>
            <SidebarGroupLabel className="text-xs font-medium text-muted-foreground">
              Mailboxes
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {navItems.map((item) => (
                  <SidebarMenuItem key={item.id}>
                    <SidebarMenuButton isActive={item.id === 'inbox'} tooltipContent={item.label}>
                      <item.icon className="h-4 w-4" />
                      <span>{item.label}</span>
                      {item.badge ? (
                        <Badge variant="secondary" className="ml-auto">
                          {item.badge}
                        </Badge>
                      ) : null}
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
          <SidebarSeparator />
          <SidebarGroup>
            <SidebarGroupLabel className="text-xs font-medium text-muted-foreground">
              Accounts
            </SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {connections.length === 0 ? (
                  <SidebarMenuItem>
                    <SidebarMenuButton className="text-muted-foreground">
                      No accounts connected
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ) : (
                  connections.map((connection) => (
                    <SidebarMenuItem key={connection.id}>
                      <SidebarMenuButton>
                        <span className="mr-auto flex items-center gap-2">
                          <span className="inline-block size-2 rounded-full bg-emerald-500" />
                          {connection.email}
                        </span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))
                )}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter className="px-3 pb-4">
          <Button
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2 text-muted-foreground"
            onClick={logout}
          >
            <LogOut className="h-4 w-4" />
            Logout
          </Button>
        </SidebarFooter>
      </Sidebar>

      <SidebarInset className="bg-background">
        <div className="flex h-full flex-col">
          <header className="border-b border-border px-6 py-4">
            <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-xl font-semibold tracking-tight">
                  {user ? `${user.name.split(' ')[0]}'s Inbox` : 'Inbox'}
                </h1>
                <p className="text-sm text-muted-foreground">
                  Ready for 800 linked accounts—currently showing the latest 15 synced threads.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={handleRefresh} disabled={refreshing}>
                  <RefreshCw className={cn('h-4 w-4', refreshing && 'animate-spin')} />
                  <span className="ml-2">Refresh</span>
                </Button>
              </div>
            </div>
            {errorMessage ? (
              <p className="mt-3 rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {errorMessage}
              </p>
            ) : null}
          </header>

          <div className="flex flex-1 overflow-hidden">
            <div className="flex w-full max-w-md flex-col border-r border-border">
              <div className="flex items-center gap-2 border-b border-border p-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
                  <Input
                    placeholder="Search mail"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>
              <ScrollArea className="flex-1">
                {initializing ? (
                  <div className="flex h-full items-center justify-center">
                    <p className="text-sm text-muted-foreground">Loading mail…</p>
                  </div>
                ) : filteredEmails.length === 0 ? (
                  <div className="p-8 text-center text-muted-foreground">
                    <p className="text-lg mb-2">No emails match your search</p>
                    <p className="text-sm">Try a different query or refresh the inbox.</p>
                  </div>
                ) : (
                  <div className="divide-y divide-border">
                    {filteredEmails.map((email) => {
                      const unread = !email.isRead;
                      return (
                        <button
                          key={email.id}
                          onClick={() => setSelectedEmailId(email.id)}
                          className={cn(
                            'flex w-full flex-col gap-1 px-4 py-3 text-left transition-colors',
                            email.id === selectedEmailId
                              ? 'bg-muted/70'
                              : 'hover:bg-muted/40 focus:bg-muted/60',
                          )}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2">
                              <Avatar className="h-8 w-8 border">
                                <AvatarFallback>
                                  {email.fromName
                                    .split(' ')
                                    .map((part) => part[0])
                                    .join('')
                                    .slice(0, 2)
                                    .toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <span
                                className={cn(
                                  'text-sm font-medium',
                                  unread ? 'text-foreground' : 'text-muted-foreground',
                                )}
                              >
                                {email.fromName}
                              </span>
                            </div>
                            <span className="text-xs text-muted-foreground">
                              {format(new Date(email.receivedAt), 'MMM d, h:mm a')}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <p
                              className={cn(
                                'line-clamp-1 text-sm',
                                unread ? 'font-semibold' : 'text-muted-foreground',
                              )}
                            >
                              {email.subject}
                            </p>
                            {email.isStarred ? (
                              <Star className="h-3 w-3 flex-shrink-0 text-amber-400" />
                            ) : null}
                          </div>
                          <p className="line-clamp-2 text-xs text-muted-foreground">
                            {email.snippet}
                          </p>
                          <div className="flex gap-2">
                            {email.labels.map((label) => (
                              <Badge
                                key={`${email.id}-${label}`}
                                variant="outline"
                                className="text-[10px] uppercase"
                              >
                                {label}
                              </Badge>
                            ))}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </ScrollArea>
            </div>

            <section className="flex flex-1 flex-col">
              {selectedEmail ? (
                <>
                  <div className="flex items-center justify-between border-b border-border px-6 py-4">
                    <div>
                      <h2 className="text-lg font-semibold">{selectedEmail.subject}</h2>
                      <p className="text-sm text-muted-foreground">
                        {selectedEmail.fromEmail} •{' '}
                        {format(new Date(selectedEmail.receivedAt), 'MMM d, h:mm a')}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm">
                        Reply
                      </Button>
                      <Button variant="outline" size="sm">
                        Forward
                      </Button>
                      <Button variant="outline" size="icon">
                        <Star className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                  <ScrollArea className="flex-1">
                    <article className="prose prose-sm dark:prose-invert max-w-none space-y-4 px-6 py-6">
                      <p>{selectedEmail.body}</p>
                      <p>
                        Flux only fetches the latest 15 messages per linked account so you can wire
                        in up to 800 inboxes without breaking a sweat. Older threads hydrate on
                        demand as you scroll back in time.
                      </p>
                      <p className="text-muted-foreground">
                        — The Flux team, crafting a calmer communication stack.
                      </p>
                    </article>
                  </ScrollArea>
                </>
              ) : (
                <div className="flex h-full flex-1 flex-col items-center justify-center gap-2 text-center">
                  <h2 className="text-lg font-semibold">No email selected</h2>
                  <p className="text-sm text-muted-foreground">
                    Choose a conversation from the list to preview the Mail0-inspired layout.
                  </p>
                </div>
              )}
            </section>
          </div>
        </div>
      </SidebarInset>
    </div>
  );
}
