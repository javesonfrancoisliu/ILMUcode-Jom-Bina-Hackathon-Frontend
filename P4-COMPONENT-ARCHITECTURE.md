# P4 Component Architecture & File Structure

**Complete breakdown of every component P4 will build, their props, state, and integration points.**

---

## FILE TREE: P4-OWNED CODE

```
apps/web/
├── app/
│   ├── layout.tsx                             # Root layout (P3 builds, P4 coordinates AppShell)
│   ├── (agent)/
│   │   ├── layout.tsx                         # Agent layout (sidebar + AppShell)
│   │   └── agent/
│   │       ├── page.tsx                       # Dashboard [P4]
│   │       ├── listings/
│   │       │   ├── page.tsx                   # Listings table [P4]
│   │       │   ├── new/
│   │       │   │   └── page.tsx               # New listing wizard [P4]
│   │       │   └── [id]/
│   │       │       └── page.tsx               # Edit listing (stretch) [P4]
│   │       ├── inquiries/
│   │       │   └── page.tsx                   # Inquiries + quotes [P4]
│   │       ├── contact-requests/
│   │       │   └── page.tsx                   # Contact inbox [P4]
│   │       └── billing/
│   │           └── page.tsx                   # Billing stub [P4]
│   │
│   ├── (admin)/
│   │   ├── layout.tsx                         # Admin layout (sidebar + AppShell)
│   │   └── admin/
│   │       ├── verifications/
│   │       │   └── page.tsx                   # Verification queue [P4]
│   │       └── listings/
│   │           └── page.tsx                   # Flagged listings [P4]
│   │
│   └── (student)/                             # P3 owns
│
├── components/
│   ├── ui/                                    # shadcn primitives [P4]
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── dialog.tsx
│   │   ├── form.tsx
│   │   ├── input.tsx
│   │   ├── label.tsx
│   │   ├── select.tsx
│   │   ├── sheet.tsx
│   │   ├── table.tsx
│   │   ├── tabs.tsx
│   │   ├── toast.tsx
│   │   └── [others as needed]
│   │
│   ├── layout/
│   │   ├── AppShell.tsx                       # Main navigation shell [P4]
│   │   ├── Sidebar.tsx                        # Sidebar nav [P4]
│   │   ├── TopNav.tsx                         # Top bar + user menu [P4]
│   │   └── MobileNav.tsx                      # Mobile drawer [P4]
│   │
│   ├── agent/
│   │   ├── StatCards.tsx                      # KPI display [P4]
│   │   ├── ListingsTable.tsx                  # Agent's listings [P4]
│   │   ├── InquiryList.tsx                    # Inquiries list [P4]
│   │   ├── QuoteSheet.tsx                     # Quote form [P4]
│   │   └── UpgradeModal.tsx                   # Quota upgrade [P4]
│   │
│   ├── admin/
│   │   ├── VerificationTable.tsx              # Verification queue [P4]
│   │   ├── VerificationRow.tsx                # Single verification row [P4]
│   │   ├── ListingModeration.tsx              # Flagged listings [P4]
│   │   ├── ModerationRow.tsx                  # Single flagged listing row [P4]
│   │   └── ConfirmationDialog.tsx             # Approve/reject/hide dialogs [P4]
│   │
│   ├── contact/
│   │   ├── ContactInbox.tsx                   # Inbox wrapper [P4]
│   │   ├── ContactRequestRow.tsx              # Single request row [P4]
│   │   ├── ContactRevealSheet.tsx             # (Shared with P3)
│   │   └── ContactActionButtons.tsx           # Call/WA/mark contacted [P4]
│   │
│   ├── listing/
│   │   ├── ListingForm.tsx                    # 3-step wizard [P4]
│   │   ├── ListingFormStep1.tsx               # Property info [P4]
│   │   ├── ListingFormStep2.tsx               # Unit details [P4]
│   │   ├── ListingFormStep3.tsx               # Amenities, photos, rules [P4]
│   │   ├── PhotoUploader.tsx                  # Cloudinary upload [P4]
│   │   ├── PhotoGallery.tsx                   # Photo preview + reorder [P4]
│   │   ├── QuotaMeter.tsx                     # Quota display [P4]
│   │   ├── AgentCard.tsx                      # Agent summary (no contact) [P4]
│   │   ├── UnitCard.tsx                       # (P3 owns for student side)
│   │   └── ListingsTable.tsx                  # (see agent/ folder)
│   │
│   └── [match/]                               # P3 owns student match components
│
├── lib/
│   ├── api.ts                                 # API client [P3 owns, P4 uses]
│   ├── auth.ts                                # Clerk integration [P3 owns, P4 uses]
│   ├── queries.ts                             # Query keys [P3 owns, P4 uses]
│   ├── schemas.ts                             # Zod schemas [P3 owns, P4 uses]
│   └── utils/                                 # Shared utilities
│       ├── format-money.ts                    # Format sen → RM [P4]
│       └── [others]
│
├── middleware.ts                              # Route guards [P3 owns, P4 coordinates]
├── tailwind.config.ts                         # Design tokens [P4]
├── globals.css                                # Global styles [P4]
└── [config files]
```

---

## COMPONENT HIERARCHY & DATA FLOW

### 1. Layout Components

#### AppShell.tsx (Root Navigation Container)

```typescript
// Location: components/layout/AppShell.tsx
// Purpose: Wrapper for all authenticated pages (agent, admin, student)

interface AppShellProps {
  children: React.ReactNode;
  role: 'student' | 'agent' | 'admin';
  user: User;
}

// Renders:
// ┌─ TopNav (logo, search, notifications, user menu)
// ├─ Sidebar (responsive on mobile)
// └─ Content (children)

// Key features:
// - Desktop: 280px fixed sidebar, rest is content
// - Mobile: Drawer sidebar, full-width content
// - Responsive breakpoint: 768px (tablet and below → drawer)
// - Notification badge: shows unread contact count
// - User menu: profile, logout, (admin: "switch to admin" if applicable)
```

**State:**
- `sidebarOpen: boolean` (mobile drawer)
- `unreadContactCount: number` (agent only)

**Data:**
- Query: `useQuery(qk.contacts())` for unread count (agent only)
- User data: from `Clerk` session

**Children expectations:**
- Pages expect AppShell to handle layout, they handle content
- Pages should use `className="container mx-auto px-4"` for responsive spacing

---

#### Sidebar.tsx (Navigation Menu)

```typescript
// Location: components/layout/Sidebar.tsx
// Purpose: Vertical nav for desktop, drawer for mobile

interface SidebarProps {
  role: 'agent' | 'admin' | 'student';
  open?: boolean;
  onClose?: () => void;
}

// Renders:
// - Logo at top (height: 60px)
// - Navigation items (agent vs admin vs student different)
// - Logout at bottom

// Agent nav:
// ├─ Dashboard
// ├─ Listings
// ├─ Inquiries
// ├─ Contact Requests [badge: unread count]
// └─ Billing

// Admin nav:
// ├─ Verifications
// ├─ Flagged Listings
// └─ Audit Logs (stretch)

// Student nav: (P3 owns)
```

**Icons:** Lucide React

```typescript
import { Home, Building2, Mail, Phone, CreditCard, Shield, LogOut } from 'lucide-react';

const agentNav = [
  { icon: Home, label: 'Dashboard', href: '/agent' },
  { icon: Building2, label: 'Listings', href: '/agent/listings', badge: null },
  { icon: Mail, label: 'Inquiries', href: '/agent/inquiries' },
  { icon: Phone, label: 'Contact Requests', href: '/agent/contact-requests', badge: unreadCount },
  { icon: CreditCard, label: 'Billing', href: '/agent/billing' },
];
```

---

#### TopNav.tsx (Header Bar)

```typescript
// Location: components/layout/TopNav.tsx
// Purpose: Logo, search (placeholder), user menu, notifications

interface TopNavProps {
  onMenuClick?: () => void;
}

// Renders:
// - Hamburger (mobile)
// - RentAja logo (or link to home)
// - Search bar (placeholder, not functional)
// - Notification bell with badge (agent only)
// - User avatar + dropdown

// Dropdown:
// - Profile (stretch)
// - Logout
// - Theme toggle (stretch)
```

---

### 2. Agent Dashboard Page

#### /agent/page.tsx (Dashboard Page)

```typescript
// Location: app/(agent)/agent/page.tsx
// Purpose: Agent's first screen after sign-in

export default function AgentDashboard() {
  const { data: dashboard, isLoading, error } = useQuery(qk.dashboard());
  const router = useRouter();

  if (isLoading) return <DashboardSkeleton />;
  if (error) return <ErrorState />;

  return (
    <div className="space-y-8">
      {/* Header: Agent name, plan, quota chips */}
      <DashboardHeader agent={dashboard.agent} quota={dashboard.quota} />

      {/* Stat cards: views, inquiries, quotes, contacts */}
      <StatCards stats={dashboard.stats} />

      {/* Quota warning: "1 slot left, upgrade to Starter for 15 listings" */}
      <QuotaAlert quota={dashboard.quota} onUpgrade={() => router.push('/agent/billing')} />

      {/* Listings table: recent listings with quick actions */}
      <ListingsTable listings={dashboard.recent_listings} onCreateNew={() => router.push('/agent/listings/new')} />

      {/* Quick actions: buttons to common flows */}
      <QuickActions />
    </div>
  );
}
```

**Data:**

```typescript
// GET /agent/dashboard
interface DashboardResponse {
  agent: {
    name: string;
    agency: string;
    verified: boolean;
    ren: string;
  };
  plan: {
    name: 'FREE' | 'STARTER' | 'PRO' | 'AGENCY';
    listings_limit: number;
    quotes_allowance: number;
  };
  stats: {
    views: number;
    inquiries: number;
    quotes: number;
    contacts: number;
  };
  quota: {
    listings: { used: number; limit: number };
    quotes: { used: number; limit: number };
  };
  recent_listings: Array<{
    id: string;
    name: string;
    rent_sen: number;
    status: 'draft' | 'published' | 'paused' | 'rented' | 'archived';
    inquiries_count: number;
  }>;
}
```

---

#### StatCards.tsx (KPI Display)

```typescript
// Location: components/agent/StatCards.tsx

interface StatCardsProps {
  stats: {
    views: number;
    inquiries: number;
    quotes: number;
    contacts: number;
  };
}

export function StatCards({ stats }: StatCardsProps) {
  const cards = [
    { icon: Eye, label: 'Views', value: stats.views },
    { icon: MessageSquare, label: 'Inquiries', value: stats.inquiries },
    { icon: FileText, label: 'Quotes', value: stats.quotes },
    { icon: Users, label: 'Contacts', value: stats.contacts },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card key={card.label} className="p-6">
          <card.icon className="w-5 h-5 text-brand-blue mb-2" />
          <p className="text-text-secondary text-sm">{card.label}</p>
          <p className="text-3xl font-semibold text-text-primary">{card.value.toLocaleString()}</p>
        </Card>
      ))}
    </div>
  );
}
```

**Responsive:** 1 column mobile, 2 columns tablet, 4 columns desktop.

---

### 3. Listing Management

#### /agent/listings/page.tsx (Listings Table Page)

```typescript
// Location: app/(agent)/agent/listings/page.tsx

export default function ListingsPage() {
  const [filters, setFilters] = useState({ status: 'all' });
  const { data: listings, isLoading } = useQuery(qk.units(filters));

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Your Listings</h1>
        <Button onClick={() => router.push('/agent/listings/new')}>
          + New Listing
        </Button>
      </div>

      {/* Filters: status */}
      <FilterTabs status={filters.status} onChange={(s) => setFilters({ ...filters, status: s })} />

      {/* Table or card view */}
      <ListingsTable listings={listings} isLoading={isLoading} />
    </div>
  );
}
```

---

#### ListingsTable.tsx (Table Display)

```typescript
// Location: components/listing/ListingsTable.tsx

interface ListingsTableProps {
  listings: Array<{
    id: string;
    name: string;
    rent_sen: number;
    status: string;
    inquiries_count: number;
  }>;
  isLoading?: boolean;
}

export function ListingsTable({ listings, isLoading }: ListingsTableProps) {
  if (isLoading) return <SkeletonTable rows={5} />;

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Unit Name</TableHead>
          <TableHead>Rent</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Inquiries</TableHead>
          <TableHead></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {listings.map((listing) => (
          <TableRow key={listing.id}>
            <TableCell>{listing.name}</TableCell>
            <TableCell>RM {formatMoney(listing.rent_sen)}</TableCell>
            <TableCell>
              <Badge variant={listing.status === 'published' ? 'default' : 'outline'}>
                {listing.status}
              </Badge>
            </TableCell>
            <TableCell>{listing.inquiries_count}</TableCell>
            <TableCell>
              <DropdownMenu>
                <DropdownMenuTrigger>⋯</DropdownMenuTrigger>
                <DropdownMenuContent>
                  <DropdownMenuItem onClick={() => router.push(`/agent/listings/${listing.id}/edit`)}>
                    Edit
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => pauseListing(listing.id)}>
                    Pause
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => archiveListing(listing.id)}>
                    Archive
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
```

**Responsive:**
- Desktop: full table
- Mobile: card-based layout (each field on its own row)

---

#### /agent/listings/new/page.tsx (New Listing Wizard)

```typescript
// Location: app/(agent)/agent/listings/new/page.tsx

export default function NewListingPage() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState({});
  const { mutate: publish } = useMutation({
    mutationFn: (data) => api('POST', '/units', data).then((u) => api('POST', `/units/${u.id}/publish`, {})),
    onSuccess: () => {
      toast.success('Listing published!');
      router.push('/agent/listings');
    },
    onError: (error) => {
      if (error.body.code === 'LISTING_LIMIT_REACHED') {
        openUpgradeModal();
      } else {
        toast.error(error.message);
      }
    },
  });

  return (
    <div className="max-w-2xl mx-auto">
      <ListingForm
        step={step}
        data={data}
        onChangeStep={setStep}
        onChangeData={setData}
        onPublish={() => publish(data)}
      />
    </div>
  );
}
```

---

#### ListingForm.tsx (3-Step Wizard)

```typescript
// Location: components/listing/ListingForm.tsx

interface ListingFormProps {
  step: 1 | 2 | 3;
  data: Partial<Listing>;
  onChangeStep: (step: 1 | 2 | 3) => void;
  onChangeData: (data: Partial<Listing>) => void;
  onPublish: () => void;
  initialData?: Listing;
}

export function ListingForm({ step, data, onChangeStep, onChangeData, onPublish }: ListingFormProps) {
  const form = useForm({ defaultValues: data });

  const handleNext = async () => {
    const isValid = await form.trigger();
    if (isValid && step < 3) onChangeStep((step + 1) as 1 | 2 | 3);
  };

  const handlePrevious = () => {
    if (step > 1) onChangeStep((step - 1) as 1 | 2 | 3);
  };

  const handleSaveDraft = async () => {
    const isValid = await form.trigger();
    if (isValid) {
      await api('POST', '/units', { ...data, status: 'draft' });
      toast.success('Saved to draft');
    }
  };

  return (
    <Form {...form}>
      <form className="space-y-8">
        {/* Progress indicator */}
        <div className="flex gap-2">
          <div className={`flex-1 h-1 rounded ${step >= 1 ? 'bg-brand-blue' : 'bg-border'}`} />
          <div className={`flex-1 h-1 rounded ${step >= 2 ? 'bg-brand-blue' : 'bg-border'}`} />
          <div className={`flex-1 h-1 rounded ${step >= 3 ? 'bg-brand-blue' : 'bg-border'}`} />
        </div>

        {/* Step content */}
        {step === 1 && <ListingFormStep1 form={form} onChangeData={onChangeData} />}
        {step === 2 && <ListingFormStep2 form={form} onChangeData={onChangeData} />}
        {step === 3 && <ListingFormStep3 form={form} onChangeData={onChangeData} />}

        {/* Actions */}
        <div className="flex gap-3 justify-between">
          <Button variant="outline" onClick={handlePrevious} disabled={step === 1}>
            ← Back
          </Button>
          <Button variant="ghost" onClick={handleSaveDraft}>
            Save Draft
          </Button>
          <Button onClick={step === 3 ? onPublish : handleNext}>
            {step === 3 ? 'Publish' : 'Next →'}
          </Button>
        </div>
      </form>
    </Form>
  );
}
```

---

#### PhotoUploader.tsx (Cloudinary Integration)

```typescript
// Location: components/listing/PhotoUploader.tsx

interface PhotoUploaderProps {
  photos: Array<{ url: string; position: number }>;
  onAdd: (url: string) => void;
  onRemove: (index: number) => void;
  onReorder: (photos: Array<{ url: string; position: number }>) => void;
}

export function PhotoUploader({ photos, onAdd, onRemove, onReorder }: PhotoUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFileSelect = async (file: File) => {
    setUploading(true);
    setProgress(0);

    try {
      // Cloudinary direct upload (unsigned)
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', process.env.NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET!);
      formData.append('cloud_name', process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME!);

      const xhr = new XMLHttpRequest();
      xhr.upload.onprogress = (e) => {
        setProgress(Math.round((e.loaded / e.total) * 100));
      };
      xhr.onload = () => {
        const result = JSON.parse(xhr.responseText);
        onAdd(result.secure_url);
        setUploading(false);
        setProgress(0);
      };
      xhr.open('POST', `https://api.cloudinary.com/v1_1/${process.env.NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME}/image/upload`);
      xhr.send(formData);
    } catch (error) {
      toast.error('Upload failed');
      setUploading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="text-sm text-text-secondary">
        {photos.length} / 10 photos (minimum 3)
      </div>

      {/* Upload area */}
      <div className="border-2 border-dashed border-border rounded-lg p-8 text-center cursor-pointer hover:border-brand-blue">
        <input
          type="file"
          accept="image/*"
          multiple
          onChange={(e) => Array.from(e.target.files || []).forEach(handleFileSelect)}
          disabled={uploading}
          className="hidden"
          id="photo-input"
        />
        <label htmlFor="photo-input" className="cursor-pointer">
          <CloudUpload className="w-8 h-8 mx-auto mb-2 text-text-muted" />
          <p className="font-medium">Click to upload</p>
          <p className="text-sm text-text-muted">or drag and drop</p>
        </label>
      </div>

      {/* Progress */}
      {uploading && (
        <div className="space-y-2">
          <div className="w-full bg-border rounded-full h-2">
            <div className="bg-brand-blue h-2 rounded-full transition-all" style={{ width: `${progress}%` }} />
          </div>
          <p className="text-sm text-text-secondary">{progress}%</p>
        </div>
      )}

      {/* Photo gallery (reorderable) */}
      <PhotoGallery
        photos={photos}
        onRemove={onRemove}
        onReorder={onReorder}
      />
    </div>
  );
}
```

---

### 4. Inquiries & Quotes

#### /agent/inquiries/page.tsx (Inquiries Page)

```typescript
// Location: app/(agent)/agent/inquiries/page.tsx

export default function InquiriesPage() {
  const { data: inquiries, isLoading } = useQuery(qk.agentInquiries());
  const { data: quota } = useQuery(qk.agentQuota());
  const [selectedInquiry, setSelectedInquiry] = useState<Inquiry | null>(null);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">Inquiries</h1>
        <div className="flex items-center gap-2">
          <span className="text-sm text-text-secondary">Credits: {quota?.quotes?.used} / {quota?.quotes?.limit}</span>
          {quota?.quotes?.used === quota?.quotes?.limit && (
            <Button size="sm" variant="outline" onClick={() => router.push('/agent/billing')}>
              Buy Credits
            </Button>
          )}
        </div>
      </div>

      <InquiryList
        inquiries={inquiries}
        isLoading={isLoading}
        selectedId={selectedInquiry?.id}
        onSelect={setSelectedInquiry}
      />

      {selectedInquiry && (
        <QuoteSheet
          inquiry={selectedInquiry}
          onSuccess={() => {
            setSelectedInquiry(null);
            queryClient.invalidateQueries(qk.agentInquiries());
            queryClient.invalidateQueries(qk.agentQuota());
          }}
        />
      )}
    </div>
  );
}
```

---

#### InquiryList.tsx (Inquiry Listing)

```typescript
// Location: components/agent/InquiryList.tsx

interface InquiryListProps {
  inquiries: Inquiry[];
  isLoading?: boolean;
  selectedId?: string;
  onSelect: (inquiry: Inquiry) => void;
}

export function InquiryList({ inquiries, isLoading, selectedId, onSelect }: InquiryListProps) {
  if (isLoading) return <div>Loading inquiries...</div>;

  return (
    <div className="space-y-3">
      {inquiries.length === 0 ? (
        <p className="text-center text-text-muted py-8">No inquiries yet</p>
      ) : (
        inquiries.map((inquiry) => (
          <Card
            key={inquiry.id}
            className={`p-4 cursor-pointer transition ${selectedId === inquiry.id ? 'ring-2 ring-brand-blue' : ''}`}
            onClick={() => onSelect(inquiry)}
          >
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-semibold">{inquiry.student_name}</h3>
                <p className="text-sm text-text-secondary">{inquiry.unit_name}</p>
                <p className="text-sm text-text-muted mt-1">{inquiry.message}</p>
              </div>
              {inquiry.match_score && (
                <Badge variant="outline">{inquiry.match_score}% match</Badge>
              )}
            </div>
            <p className="text-xs text-text-muted mt-2">{formatRelativeTime(inquiry.created_at)}</p>
          </Card>
        ))
      )}
    </div>
  );
}
```

---

#### QuoteSheet.tsx (Quote Form)

```typescript
// Location: components/agent/QuoteSheet.tsx

interface QuoteSheetProps {
  inquiry: Inquiry;
  onSuccess: () => void;
}

export function QuoteSheet({ inquiry, onSuccess }: QuoteSheetProps) {
  const form = useForm<QuoteForm>({
    defaultValues: {
      rent_sen: inquiry.unit?.rent_sen || 0,
      deposit_sen: inquiry.unit?.deposit_sen || 0,
      move_in: inquiry.student?.move_in_date || undefined,
      includes: [],
      expires_in_hours: 72,
      note: '',
    },
  });

  const { mutate: submitQuote, isPending } = useMutation({
    mutationFn: (data: QuoteForm) => api('POST', `/inquiries/${inquiry.id}/quotes`, data),
    onSuccess: (response) => {
      toast.success('Quote sent!');
      onSuccess();
    },
    onError: (error) => {
      if (error.body.code === 'QUOTE_LIMIT_REACHED') {
        // Open upgrade modal for quotes
      } else {
        toast.error(error.message);
      }
    },
  });

  return (
    <Sheet open={true}>
      <SheetContent>
        <SheetHeader>
          <SheetTitle>Send Quote</SheetTitle>
        </SheetHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit((data) => submitQuote(data))} className="space-y-4">
            <FormField
              name="rent_sen"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Rent (RM)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      {...field}
                      onChange={(e) => field.onChange(parseInt(e.target.value) * 100)}
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              name="deposit_sen"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Deposit (RM)</FormLabel>
                  <FormControl>
                    <Input type="number" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              name="move_in"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Move-in Date</FormLabel>
                  <FormControl>
                    <Input type="date" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              name="note"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Additional Notes</FormLabel>
                  <FormControl>
                    <Textarea {...field} rows={3} />
                  </FormControl>
                </FormItem>
              )}
            />

            <Button type="submit" className="w-full" disabled={isPending}>
              {isPending ? 'Sending...' : 'Send Quote'}
            </Button>
          </form>
        </Form>
      </SheetContent>
    </Sheet>
  );
}
```

---

### 5. Contact Requests

#### /agent/contact-requests/page.tsx (Contact Inbox Page)

```typescript
// Location: app/(agent)/agent/contact-requests/page.tsx

export default function ContactRequestsPage() {
  const [status, setStatus] = useState<'all' | 'new' | 'contacted' | 'closed'>('all');
  const { data: requests, isLoading } = useQuery(qk.agentContactRequests(status));

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold">Contact Requests</h1>

      {/* Tabs */}
      <Tabs value={status} onValueChange={(v) => setStatus(v as any)}>
        <TabsList>
          <TabsTrigger value="all">All</TabsTrigger>
          <TabsTrigger value="new">
            New {status === 'new' && `(${requests?.length || 0})`}
          </TabsTrigger>
          <TabsTrigger value="contacted">Contacted</TabsTrigger>
          <TabsTrigger value="closed">Closed</TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Requests list */}
      <ContactInbox requests={requests} isLoading={isLoading} />
    </div>
  );
}
```

---

#### ContactInbox.tsx (Contact List Wrapper)

```typescript
// Location: components/contact/ContactInbox.tsx

interface ContactInboxProps {
  requests: ContactRequest[];
  isLoading?: boolean;
}

export function ContactInbox({ requests, isLoading }: ContactInboxProps) {
  if (isLoading) return <div>Loading...</div>;
  if (!requests.length) return <p className="text-center text-text-muted">No requests</p>;

  return (
    <div className="space-y-3">
      {requests.map((request) => (
        <ContactRequestRow key={request.id} request={request} />
      ))}
    </div>
  );
}
```

---

#### ContactRequestRow.tsx (Single Request)

```typescript
// Location: components/contact/ContactRequestRow.tsx

interface ContactRequestRowProps {
  request: ContactRequest;
}

export function ContactRequestRow({ request }: ContactRequestRowProps) {
  const { mutate: updateStatus } = useMutation({
    mutationFn: (status: string) => api('POST', `/agent/contact-requests/${request.id}/status`, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries(qk.agentContactRequests());
    },
  });

  const isNew = request.status === 'new';

  return (
    <Card className="p-4">
      <div className="flex gap-4">
        {/* Status indicator */}
        <div className={`w-3 h-3 rounded-full flex-shrink-0 mt-1 ${isNew ? 'bg-brand-blue' : 'bg-border'}`} />

        {/* Content */}
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold">{request.student_name}</h3>
          <p className="text-sm text-text-secondary">{request.university}</p>
          <p className="text-sm text-text-muted">{request.unit}</p>
          <p className="text-xs text-text-muted mt-1">{formatRelativeTime(request.created_at)}</p>
        </div>

        {/* Actions */}
        <div className="flex gap-2">
          {request.phone && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => window.location.href = `tel:${request.phone}`}
            >
              <Phone className="w-4 h-4" />
            </Button>
          )}
          {request.phone && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => window.location.href = `https://wa.me/${request.phone.replace(/\D/g, '')}`}
            >
              WA
            </Button>
          )}
          <Button
            size="sm"
            onClick={() => updateStatus(isNew ? 'contacted' : 'closed')}
          >
            {isNew ? 'Mark Contacted' : 'Mark Closed'}
          </Button>
        </div>
      </div>
    </Card>
  );
}
```

---

### 6. Admin Components

#### VerificationTable.tsx (Admin Verification Queue)

```typescript
// Location: components/admin/VerificationTable.tsx

export function VerificationTable() {
  const { data: verifications, isLoading } = useQuery({
    queryKey: ['admin', 'verifications', 'pending'],
    queryFn: () => api('GET', '/admin/verifications?status=pending'),
  });

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Agent Name</TableHead>
          <TableHead>Agency</TableHead>
          <TableHead>REN</TableHead>
          <TableHead>SSM</TableHead>
          <TableHead>Submitted</TableHead>
          <TableHead></TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {verifications?.map((v) => (
          <VerificationRow key={v.id} verification={v} />
        ))}
      </TableBody>
    </Table>
  );
}
```

---

#### VerificationRow.tsx (Single Verification)

```typescript
// Location: components/admin/VerificationRow.tsx

export function VerificationRow({ verification }: { verification: Verification }) {
  const { mutate: approve } = useMutation({
    mutationFn: () => api('PATCH', `/admin/verifications/${verification.id}`, { status: 'approved' }),
    onSuccess: () => {
      toast.success('Agent approved');
      queryClient.invalidateQueries({ queryKey: ['admin', 'verifications'] });
    },
  });

  const { mutate: reject } = useMutation({
    mutationFn: (reason: string) =>
      api('PATCH', `/admin/verifications/${verification.id}`, { status: 'rejected', reason }),
    onSuccess: () => {
      toast.success('Agent rejected');
      queryClient.invalidateQueries({ queryKey: ['admin', 'verifications'] });
    },
  });

  return (
    <TableRow>
      <TableCell>{verification.agent_name}</TableCell>
      <TableCell>{verification.agency}</TableCell>
      <TableCell>{verification.ren}</TableCell>
      <TableCell>{verification.ssm || '—'}</TableCell>
      <TableCell>{formatDate(verification.submitted_at)}</TableCell>
      <TableCell>
        <div className="flex gap-2">
          <Button size="sm" onClick={() => approve()}>
            Approve
          </Button>
          <Button
            size="sm"
            variant="outline"
            onClick={() => openRejectDialog(() => reject(/* reason */))}
          >
            Reject
          </Button>
        </div>
      </TableCell>
    </TableRow>
  );
}
```

---

## DATA FLOW & QUERY KEY STRUCTURE

### Query Keys (All in lib/queries.ts, P3 owns)

```typescript
export const qk = {
  // Agent
  dashboard: () => ['agent', 'dashboard'],
  agentUnits: () => ['agent', 'units'],
  agentInquiries: () => ['agent', 'inquiries'],
  agentQuota: () => ['agent', 'quota'],
  agentContactRequests: (status?: string) => ['agent', 'contacts', status || 'all'],
  
  // Admin
  adminVerifications: (status?: string) => ['admin', 'verifications', status || 'pending'],
  adminListings: (flagged?: boolean) => ['admin', 'listings', flagged ? 'flagged' : 'all'],
};
```

### Mutation Flow (Example: Send Quote)

```
User clicks "Send Quote"
  ↓
QuoteSheet.tsx opens
  ↓
Form validation (Zod schema)
  ↓
useMutation calls api('POST', '/inquiries/{id}/quotes', data)
  ↓
lib/api.ts: adds Bearer JWT, error handling
  ↓
Backend: validates, decrements credits, responds 201 or 402
  ↓
If 201: invalidateQueries(qk.agentQuota()) → UI updates
If 402: open UpgradeModal
  ↓
toast("Quote sent!") or toast.error()
```

---

## ERROR HANDLING STRATEGY

### Error Types P4 Must Handle

| Code | Status | Handler | UI |
|---|---|---|---|
| `LISTING_LIMIT_REACHED` | 402 | Catch in ListingForm, open UpgradeModal | "Free plan limit reached" |
| `QUOTE_LIMIT_REACHED` | 402 | Catch in QuoteSheet, open UpgradeModal | "Out of quotes" |
| `CONTACT_LIMIT_REACHED` | 409 | Show toast | "Already requested this agent" |
| `UNAUTHORIZED` | 401 | Redirect to login | (middleware) |
| `FORBIDDEN` | 403 | Show 403 page | (middleware) |
| `VALIDATION_ERROR` | 422 | Display field errors | Show errors in form |
| Other | any | Toast with trace_id | "Something went wrong (ID: xxx)" |

### Error Response Shape (P1 defines)

```typescript
interface ApiErrorResponse {
  code: string;           // e.g., "LISTING_LIMIT_REACHED"
  message: string;        // Human-readable
  details?: Record<string, any>;  // Field-specific errors
  trace_id?: string;      // For support
}
```

---

## STYLING APPROACH: TAILWIND + BRAND TOKENS

### Token Usage (No inline styles)

```typescript
// ❌ Don't do this
className="bg-blue-500 text-white px-4 py-2 rounded"

// ✅ Do this
className="bg-brand-blue text-white px-4 py-2 rounded-md"
```

### Responsive Helpers

```typescript
// Mobile-first
className="p-4 md:p-6 lg:p-8"
className="flex flex-col md:flex-row"
className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4"
```

---

This architecture ensures:
- ✅ Consistency across all agent/admin pages
- ✅ No duplicate logic
- ✅ Reusable components
- ✅ Clear data flow
- ✅ Responsive on all breakpoints
- ✅ Type-safe with TypeScript
- ✅ Coordinated with P3 on shared code

**Ready to build.** 🚀
