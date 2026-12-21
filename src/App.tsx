import React, { useState, useEffect, useMemo } from 'react';
import logoUrl from './assets/images/wellness_hub_logo_1783331564869.jpg';
import { 
  Users, 
  User,
  Calendar, 
  Plus, 
  Trash2, 
  Clock, 
  CheckCircle2, 
  Sparkles, 
  UserPlus, 
  ChevronLeft, 
  ChevronRight, 
  HelpCircle, 
  SlidersHorizontal,
  Info,
  Layers,
  Heart,
  Scale,
  Pencil,
  Check,
  X,
  Shield,
  Lock,
  Unlock,
  Key,
  Eye,
  EyeOff,
  Settings,
  Mail,
  Phone,
  UserCheck,
  Crown,
  Bell,
  Menu,
  Link,
  FileText,
  Image,
  ExternalLink,
  Upload,
  Maximize2,
  Minimize2,
  RotateCcw,
  Filter,
  Search,
  History,
  ListOrdered,
  ArrowUpDown,
  ChevronDown,
  Home,
  PartyPopper,
  Presentation,
  BarChart3
} from 'lucide-react';
import { Coach, Slot, SlotSummary, Booking, ComputedBooking, TreatmentType, Member, PaymentRequest, EventItem, AppNotification, UtilityItem, OperatorEarning, MonthlyCheque, Contact, ShakePartyConfig, HomConfig, BookingAuditLog } from './types';
import PublicClientBooking from './components/PublicClientBooking';
import { PersonalReport } from './components/PersonalReport';
import { AdminReport } from './components/AdminReport';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';
import { MobileBottomNav } from './components/MobileBottomNav';
import {
  getItalianDayName,
  formatItalianDate,
  formatItalianDateWithYear,
  formatItalianShortDate,
  formatItalianFullDate,
  formatItalianMonth,
  parseBookingSlotId,
  getWeekDates,
  getTodayDateStr,
  getNextTuesday,
  addDaysToDateStr,
  getMondayOfWeek,
} from './utils/dateUtils';


export default function App() {
  // Navigation & context states
  const [selectedMonday, setSelectedMonday] = useState<string>('');
  const [coaches, setCoaches] = useState<Coach[]>([]);
  const [summaries, setSummaries] = useState<SlotSummary[]>([]);
  const [corpoBookings, setCorpoBookings] = useState<ComputedBooking[]>([]);
  const [allBookings, setAllBookings] = useState<ComputedBooking[]>([]);
  const [allCustomSlots, setAllCustomSlots] = useState<Slot[]>([]);
  const [currentCoachId, setCurrentCoachId] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'dashboard' | 'viso' | 'corpo' | 'shakeparty' | 'hom' | 'resoconto'>('dashboard');
  const [selectedCorpoDate, setSelectedCorpoDate] = useState<string>('');
  const [selectedVisoDate, setSelectedVisoDate] = useState<string>('');
  const [visoViewMode, setVisoViewMode] = useState<'single' | 'all'>('single');
  const [showPastVisoDates, setShowPastVisoDates] = useState<boolean>(false);
  const [showMultiSlotModal, setShowMultiSlotModal] = useState<boolean>(false);
  const [multiSlotDate, setMultiSlotDate] = useState<string>('');
  const [multiSlotTreatment, setMultiSlotTreatment] = useState<TreatmentType>('viso');
  const [selectedMultiTimes, setSelectedMultiTimes] = useState<Array<{ time: string, slotType: 'fisso' | 'extra' }>>([]);
  const [customMultiTimeInput, setCustomMultiTimeInput] = useState<string>('');
  const [bookingCoachId, setBookingCoachId] = useState<string | null>(null);

  // Personal Report states (Coach Dashboard)
  const [personalReportPeriod, setPersonalReportPeriod] = useState<'daily' | 'monthly'>('daily');
  const [personalReportDate, setPersonalReportDate] = useState<string>(getTodayDateStr());
  const [personalReportMonth, setPersonalReportMonth] = useState<string>(getTodayDateStr().slice(0, 7));
  const [personalReportSearch, setPersonalReportSearch] = useState<string>('');
  const [personalReportTypeFilter, setPersonalReportTypeFilter] = useState<'all' | 'viso' | 'corpo'>('all');

  // Admin Report states (Resoconto Tab)
  const [adminReportPeriod, setAdminReportPeriod] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [adminReportDate, setAdminReportDate] = useState<string>(getTodayDateStr());
  const [adminReportMonday, setAdminReportMonday] = useState<string>('');
  const [adminReportMonth, setAdminReportMonth] = useState<string>(getTodayDateStr().slice(0, 7));
  const [adminReportSearch, setAdminReportSearch] = useState<string>('');

  // Members & Weeks persistence states
  const [members, setMembers] = useState<Member[]>([]);
  const [maxFutureWeeks, setMaxFutureWeeks] = useState<number>(2);
  const [standardVisoDays, setStandardVisoDays] = useState<number[]>([0, 2, 4]);
  const [adminMgmtTab, setAdminMgmtTab] = useState<'coaches' | 'members' | 'settings' | 'notifications' | 'logs'>('coaches');

  // Admin Chronology & Audit Logs states
  const [bookingLogs, setBookingLogs] = useState<BookingAuditLog[]>([]);
  const [isLoadingBookingLogs, setIsLoadingBookingLogs] = useState<boolean>(false);
  const [bookingLogsError, setBookingLogsError] = useState<string>('');
  const [logActionFilter, setLogActionFilter] = useState<'all' | 'created' | 'created_public' | 'updated' | 'deleted'>('all');
  const [logCoachFilter, setLogCoachFilter] = useState<string>('all');
  const [logSearchQuery, setLogSearchQuery] = useState<string>('');
  const [logSortOrder, setLogSortOrder] = useState<'desc' | 'asc'>('desc');
  const [chronologySlotModal, setChronologySlotModal] = useState<SlotSummary | null>(null);
  const [chronologyModalTab, setChronologyModalTab] = useState<'order' | 'history'>('order');
  const [slotAuditLogs, setSlotAuditLogs] = useState<BookingAuditLog[]>([]);
  const [isLoadingSlotLogs, setIsLoadingSlotLogs] = useState<boolean>(false);
  const [slotAuditLogsError, setSlotAuditLogsError] = useState<string>('');
  const [newMemberName, setNewMemberName] = useState<string>('');
  const [newMemberCoachId, setNewMemberCoachId] = useState<string>('');
  const [newMemberQuota, setNewMemberQuota] = useState<string>('');
  const [newMemberFirstMonthFree, setNewMemberFirstMonthFree] = useState<boolean>(true);
  const [memberSearchQuery, setMemberSearchQuery] = useState<string>('');

  // Payments configuration & status states
  const [quotaAmount, setQuotaAmount] = useState<number>(30);
  const [firstMonthFree, setFirstMonthFree] = useState<boolean>(true);
  const [iban, setIban] = useState<string>('IT12X1234512345123456789012');
  const [ibanHolder, setIbanHolder] = useState<string>('Lorenzo Wellness');
  const [paypalUrl, setPaypalUrl] = useState<string>('https://paypal.me/LorenzoWellness');
  const [satispayUrl, setSatispayUrl] = useState<string>('+39 333 1234567');

  const [newQuotaAmount, setNewQuotaAmount] = useState<string>('30');
  const [newFirstMonthFree, setNewFirstMonthFree] = useState<boolean>(true);
  const [newIban, setNewIban] = useState<string>('');
  const [newIbanHolder, setNewIbanHolder] = useState<string>('');
  const [newPaypalUrl, setNewPaypalUrl] = useState<string>('');
  const [newSatispayUrl, setNewSatispayUrl] = useState<string>('');

  // Notifications states
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState<boolean>(false);
  const [newNotificationTitle, setNewNotificationTitle] = useState<string>('');
  const [newNotificationMessage, setNewNotificationMessage] = useState<string>('');
  const [newNotificationRecipientId, setNewNotificationRecipientId] = useState<string>('all');
  const [isSendingNotification, setIsSendingNotification] = useState<boolean>(false);
  const [justSentNotification, setJustSentNotification] = useState<AppNotification | null>(null);
  const [expandedWhatsAppNotifIds, setExpandedWhatsAppNotifIds] = useState<Record<string, boolean>>({});

  // Utilities states
  const [utilities, setUtilities] = useState<UtilityItem[]>([]);
  const [selectedUtilityCategory, setSelectedUtilityCategory] = useState<'locandine' | 'startup' | 'listino' | 'regolamento' | null>(null);
  const [isUtilityDropdownOpen, setIsUtilityDropdownOpen] = useState<boolean>(false);
  const [isAddUtilityModalOpen, setIsAddUtilityModalOpen] = useState<boolean>(false);
  const [newUtilityTitle, setNewUtilityTitle] = useState<string>('');
  const [newUtilityType, setNewUtilityType] = useState<'link' | 'file'>('link');
  const [newUtilityUrl, setNewUtilityUrl] = useState<string>('');
  const [newUtilityFileName, setNewUtilityFileName] = useState<string>('');
  const [isSavingUtility, setIsSavingUtility] = useState<boolean>(false);

  // Operator Earnings states
  const [earnings, setEarnings] = useState<OperatorEarning[]>([]);
  const [cheques, setCheques] = useState<MonthlyCheque[]>([]);
  const [earningInputDate, setEarningInputDate] = useState<string>(getTodayDateStr());
  const [earningInputAmount, setEarningInputAmount] = useState<string>('');
  const [earningInputType, setEarningInputType] = useState<'skin' | 'corpo'>('skin');
  const [isSavingEarning, setIsSavingEarning] = useState<boolean>(false);
  const [isEarningPanelOpen, setIsEarningPanelOpen] = useState<boolean>(false);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [isAnnualBreakdownOpen, setIsAnnualBreakdownOpen] = useState<boolean>(false);
  const [editingChequeMonth, setEditingChequeMonth] = useState<string | null>(null);
  const [chequeInputAmount, setChequeInputAmount] = useState<string>('');
  const [isSavingCheque, setIsSavingCheque] = useState<boolean>(false);

  // Contacts states
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [isContactsDbOpen, setIsContactsDbOpen] = useState<boolean>(false);
  const [searchContactQuery, setSearchContactQuery] = useState<string>('');
  const [newContactName, setNewContactName] = useState<string>('');
  const [newContactPhone, setNewContactPhone] = useState<string>('');
  const [newContactSkinDate, setNewContactSkinDate] = useState<string>(getTodayDateStr());
  const [newContactEvaluation, setNewContactEvaluation] = useState<boolean>(false);
  const [newContactActivityInfo, setNewContactActivityInfo] = useState<boolean>(false);
  const [newContactSport, setNewContactSport] = useState<boolean>(false);
  const [newContactSmartboxTagliando, setNewContactSmartboxTagliando] = useState<boolean>(false);
  const [newContactProducts, setNewContactProducts] = useState<string>('');
  const [newContactNotes, setNewContactNotes] = useState<string>('');
  const [editingContactId, setEditingContactId] = useState<string | null>(null);
  const [isSavingContact, setIsSavingContact] = useState<boolean>(false);
  const [selectedContactForDetail, setSelectedContactForDetail] = useState<Contact | null>(null);

  // Reminders states for personal database
  const [newContactHasReminder, setNewContactHasReminder] = useState<boolean>(false);
  const [newContactReminderDays, setNewContactReminderDays] = useState<number>(7);
  const [newContactReminderDate, setNewContactReminderDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });
  const [newContactReminderNote, setNewContactReminderNote] = useState<string>('Follow-up contatto e feedback');
  const [contactsTabFilter, setContactsTabFilter] = useState<'all' | 'urgent' | 'reminders' | 'completed'>('all');
  const [selectedSkinMonthFilter, setSelectedSkinMonthFilter] = useState<string>('all');
  const [selectedInterestFilter, setSelectedInterestFilter] = useState<string>('all');
  const [isContactsDbFullscreen, setIsContactsDbFullscreen] = useState<boolean>(true);
  const [mobileContactsTab, setMobileContactsTab] = useState<'list' | 'form'>('list');
  const [contactsViewMode, setContactsViewMode] = useState<'cards' | 'table'>('cards');
  const [isContactsFilterModalOpen, setIsContactsFilterModalOpen] = useState<boolean>(false);
  const [isUrgentBannerDismissed, setIsUrgentBannerDismissed] = useState<boolean>(false);
  const [isRemindersDrawerOpen, setIsRemindersDrawerOpen] = useState<boolean>(false);
  const [quickReminderContact, setQuickReminderContact] = useState<Contact | null>(null);
  const [quickReminderDays, setQuickReminderDays] = useState<number>(7);
  const [quickReminderDate, setQuickReminderDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split('T')[0];
  });
  const [quickReminderNote, setQuickReminderNote] = useState<string>('Follow-up contatto');
  const [hasDismissedTodayReminderAlert, setHasDismissedTodayReminderAlert] = useState<boolean>(false);

  // Payment popup/checkout modal state
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState<boolean>(false);
  const [paymentTargetMonth, setPaymentTargetMonth] = useState<string>('');
  const [paymentTargetMember, setPaymentTargetMember] = useState<Member | null>(null);
  const [paymentInProgress, setPaymentInProgress] = useState<boolean>(false);
  const [paymentMode, setPaymentMode] = useState<'card' | 'bank_transfer' | 'paypal' | 'satispay'>('bank_transfer');
  const [paymentNotes, setPaymentNotes] = useState<string>('');
  const [paymentCro, setPaymentCro] = useState<string>('');
  const [paymentRequests, setPaymentRequests] = useState<PaymentRequest[]>([]);
  const [stripeCardNumber, setStripeCardNumber] = useState<string>('');
  const [stripeCardExpiry, setStripeCardExpiry] = useState<string>('');
  const [stripeCardCvc, setStripeCardCvc] = useState<string>('');
  const [paymentSuccessMessage, setPaymentSuccessMessage] = useState<string>('');

  // Initial user login states
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
  const [hasDismissedPaymentNotice, setHasDismissedPaymentNotice] = useState<boolean>(false);
  const [alertPaymentChoice, setAlertPaymentChoice] = useState<'bonifico'>('bonifico');
  const [isUtilityPaymentModalOpen, setIsUtilityPaymentModalOpen] = useState<boolean>(false);
  const [utilityPaymentChoice, setUtilityPaymentChoice] = useState<'bonifico' | 'paypal'>('bonifico');
  const [selectedCalendarOverviewDay, setSelectedCalendarOverviewDay] = useState<string>('all');
  const [loginSelectedCoach, setLoginSelectedCoach] = useState<Coach | null>(null);
  const [loginPinInput, setLoginPinInput] = useState<string>('');
  const [isSettingInitialPin, setIsSettingInitialPin] = useState<boolean>(false);

  // Admin and PIN Security states
  const [slotRestrictions, setSlotRestrictions] = useState<Record<string, string[]>>({});
  const [isAdminMode, setIsAdminMode] = useState<boolean>(false);
  const [adminPassword, setAdminPassword] = useState<string>('admin123');
  const [showAdminLoginModal, setShowAdminLoginModal] = useState<boolean>(false);
  const [adminPasswordInput, setAdminPasswordInput] = useState<string>('');
  const [isAdminCoachPickerOpen, setIsAdminCoachPickerOpen] = useState<boolean>(false);
  const [showPinVerifyModal, setShowPinVerifyModal] = useState<boolean>(false);
  const [pendingCoachId, setPendingCoachId] = useState<string | null>(null);
  const [pinInput, setPinInput] = useState<string>('');
  const [showSlotRestrictionModal, setShowSlotRestrictionModal] = useState<SlotSummary | null>(null);

  // Admin dropdown & quick settings states
  const [showAdminDropdown, setShowAdminDropdown] = useState<boolean>(false);
  const [selectedCoachToChangePin, setSelectedCoachToChangePin] = useState<string>('');
  const [newPinForSelectedCoach, setNewPinForSelectedCoach] = useState<string>('');
  const [newAdminPasswordInput, setNewAdminPasswordInput] = useState<string>('');

  // Editing Coach State
  const [editingCoachId, setEditingCoachId] = useState<string | null>(null);
  const [editingCoachName, setEditingCoachName] = useState<string>('');
  const [editingCoachColor, setEditingCoachColor] = useState<string>('emerald');
  const [editingCoachPin, setEditingCoachPin] = useState<string>('');
  const [editingCoachIsAdmin, setEditingCoachIsAdmin] = useState<boolean>(false);
  const [editingCoachCanCreateSlots, setEditingCoachCanCreateSlots] = useState<boolean>(false);

  // Derived permission: Admin OR coach explicitly authorized to insert booking slots ONLY
  const activeLoggedCoach = coaches.find(c => c.id === currentCoachId);
  const canAddBookingSlots = isAdminMode || !!activeLoggedCoach?.canCreateSlots;

  const getPrivilegedHeaders = (): Record<string, string> => ({
    'Content-Type': 'application/json',
    ...(currentCoachId ? { 'x-coach-id': currentCoachId } : {}),
    ...(isAdminMode ? { 'x-admin-password': adminPassword } : {})
  });
  
  // Filters
  const [treatmentFilter, setTreatmentFilter] = useState<'all' | TreatmentType>('all');
  const [coachFilter, setCoachFilter] = useState<'all' | string>('all');
  const [resocontoSubTab, setResocontoSubTab] = useState<'club' | 'coaches'>('club');
  const [selectedResocontoCoachId, setSelectedResocontoCoachId] = useState<string>('all');
  
  // Modals / Dialogs toggles
  const [activeBookingSlot, setActiveBookingSlot] = useState<SlotSummary | null>(null);
  const [showCoachMgmt, setShowCoachMgmt] = useState(false);
  const [showCustomSlotModal, setShowCustomSlotModal] = useState(false);
  const [showRulesExplanation, setShowRulesExplanation] = useState(false);
  const [showCorpoBookingModal, setShowCorpoBookingModal] = useState(false);
  const [selectedCoachForDetails, setSelectedCoachForDetails] = useState<Coach | null>(null);
  const [isEditingCoach, setIsEditingCoach] = useState<boolean>(false);
  const [editCoachName, setEditCoachName] = useState<string>('');
  const [editCoachPhone, setEditCoachPhone] = useState<string>('');
  const [editCoachEmail, setEditCoachEmail] = useState<string>('');
  const [editCoachSponsorName, setEditCoachSponsorName] = useState<string>('');
  const [editCoachPin, setEditCoachPin] = useState<string>('');
  const [editCoachStatus, setEditCoachStatus] = useState<string>('');

  // Regolamento and Events States
  const [regolamento, setRegolamento] = useState<string>('');
  const [events, setEvents] = useState<EventItem[]>([]);
  const [showRegolamentoAccordion, setShowRegolamentoAccordion] = useState<boolean>(false);
  const [showEventsAccordion, setShowEventsAccordion] = useState<boolean>(false);
  const [isEditingRegolamento, setIsEditingRegolamento] = useState<boolean>(false);
  const [editRegolamentoValue, setEditRegolamentoValue] = useState<string>('');
  const [rulesAcceptedCheckbox, setRulesAcceptedCheckbox] = useState<boolean>(false);

  // Event creation/editing Form States
  const [showEventFormModal, setShowEventFormModal] = useState<boolean>(false);
  const [eventFormTitle, setEventFormTitle] = useState<string>('');
  const [eventFormDate, setEventFormDate] = useState<string>('');
  const [eventFormTime, setEventFormTime] = useState<string>('20:00');
  const [eventFormEndTime, setEventFormEndTime] = useState<string>('');
  const [eventFormLocation, setEventFormLocation] = useState<string>('');
  const [eventFormDescription, setEventFormDescription] = useState<string>('');
  const [editingEventId, setEditingEventId] = useState<string | null>(null);

  // Shake Party states
  const [shakePartyConfig, setShakePartyConfig] = useState<ShakePartyConfig>({ date: '', time: '20:30', title: 'Shake Party Mensile', notes: '' });
  const [isEditingShakeConfig, setIsEditingShakeConfig] = useState<boolean>(false);
  const [editShakeDate, setEditShakeDate] = useState<string>('');
  const [editShakeTime, setEditShakeTime] = useState<string>('20:30');
  const [editShakeTitle, setEditShakeTitle] = useState<string>('Shake Party Mensile');
  const [editShakeNotes, setEditShakeNotes] = useState<string>('');
  const [shakeGuestName, setShakeGuestName] = useState<string>('');
  const [shakeSecondGuestName, setShakeSecondGuestName] = useState<string>('');
  const [shakePartySize, setShakePartySize] = useState<number>(1);
  const [shakeNotes, setShakeNotes] = useState<string>('');
  const [isBookingShake, setIsBookingShake] = useState<boolean>(false);

  // HOM (Herbalife Opportunity Meeting) states
  const [homConfig, setHomConfig] = useState<HomConfig>({ time: '20:30', title: 'HOM - Herbalife Opportunity Meeting', notes: '' });
  const [isEditingHomConfig, setIsEditingHomConfig] = useState<boolean>(false);
  const [editHomTime, setEditHomTime] = useState<string>('20:30');
  const [editHomTitle, setEditHomTitle] = useState<string>('HOM - Herbalife Opportunity Meeting');
  const [editHomNotes, setEditHomNotes] = useState<string>('');
  const [homGuestName, setHomGuestName] = useState<string>('');
  const [homSecondGuestName, setHomSecondGuestName] = useState<string>('');
  const [homPartySize, setHomPartySize] = useState<number>(1);
  const [homNotes, setHomNotes] = useState<string>('');
  const [isBookingHom, setIsBookingHom] = useState<boolean>(false);

  // Queue Guide on Dashboard toggle state
  const [showQueueGuide, setShowQueueGuide] = useState<boolean>(false);

  const handleCloseDetails = () => {
    setSelectedCoachForDetails(null);
    setIsEditingCoach(false);
  };

  // Coach self-registration states
  const [pendingRegistrations, setPendingRegistrations] = useState<any[]>([]);
  const [showCoachRegisterModal, setShowCoachRegisterModal] = useState<boolean>(false);
  const [showPendingRegistrationsModal, setShowPendingRegistrationsModal] = useState<boolean>(false);
  
  // Registration Form states
  const [regName, setRegName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regSponsor, setRegSponsor] = useState('');

  // Form states
  const [newGuestName, setNewGuestName] = useState('');
  const [newSecondGuestName, setNewSecondGuestName] = useState('');
  const [bookingPartySize, setBookingPartySize] = useState<number>(1);
  const [newGuestNotes, setNewGuestNotes] = useState('');
  const [newCoachName, setNewCoachName] = useState('');
  const [newCoachColor, setNewCoachColor] = useState('emerald');
  const [customSlotDate, setCustomSlotDate] = useState('');
  const [customSlotTime, setCustomSlotTime] = useState('15:00');
  const [customSlotType, setCustomSlotType] = useState<TreatmentType>('viso');
  
  // Inline edit states
  const [editingBookingId, setEditingBookingId] = useState<string | null>(null);
  const [editingGuestName, setEditingGuestName] = useState<string>('');
  
  const [corpoTime, setCorpoTime] = useState('09:00');
  const [corpoGuestName, setCorpoGuestName] = useState('');
  const [corpoNotes, setCorpoNotes] = useState('');

  // Loading & Feedback
  const [isLoading, setIsLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const getFriendlyError = (err: any, defaultMsg: string): string => {
    return err?.message || defaultMsg;
  };

  // Set initial Monday to the current week's Monday
  useEffect(() => {
    const mondayStr = getMondayOfWeek();
    setSelectedMonday(mondayStr);
    setAdminReportMonday(mondayStr);
  }, []);

  // Set dynamic favicon matching the site logo
  useEffect(() => {
    const link = (document.querySelector("link[rel~='icon']") || document.createElement('link')) as HTMLLinkElement;
    link.type = 'image/jpeg';
    link.rel = 'icon';
    link.href = logoUrl;
    document.getElementsByTagName('head')[0].appendChild(link);
  }, []);



  // Fetch coaches and slot summaries
  const fetchData = async () => {
    if (!selectedMonday) return;
    setIsLoading(true);
    try {
      // Fetch schedule summary
      const response = await fetch(`/api/schedule/summary?monday=${selectedMonday}`);
      if (!response.ok) {
        throw new Error('Errore durante il recupero dei dati.');
      }
      const data = await response.json();
      setSummaries(data.summaries || []);
      setCorpoBookings(data.corpoBookings || []);
      setAllBookings(data.allBookings || []);
      setAllCustomSlots(data.allCustomSlots || []);
      setCoaches(data.coaches || []);
      setSlotRestrictions(data.slotRestrictions || {});
      setMembers(data.members || []);
      setMaxFutureWeeks(data.maxFutureWeeks !== undefined ? data.maxFutureWeeks : 2);
      if (data.standardVisoDays !== undefined && Array.isArray(data.standardVisoDays)) {
        setStandardVisoDays(data.standardVisoDays);
      }
      if (data.shakePartyConfig) {
        setShakePartyConfig(data.shakePartyConfig);
        setEditShakeDate(data.shakePartyConfig.date || '');
        setEditShakeTime(data.shakePartyConfig.time || '20:30');
        setEditShakeTitle(data.shakePartyConfig.title || 'Shake Party Mensile');
        setEditShakeNotes(data.shakePartyConfig.notes || '');
      }
      if (data.homConfig) {
        setHomConfig(data.homConfig);
        setEditHomTime(data.homConfig.time || '20:30');
        setEditHomTitle(data.homConfig.title || 'HOM - Herbalife Opportunity Meeting');
        setEditHomNotes(data.homConfig.notes || '');
      }
      
      // Fetch admin password config
      let resolvedAdminPassword = adminPassword;
      const adminConfResponse = await fetch('/api/admin/config');
      if (adminConfResponse.ok) {
        const adminData = await adminConfResponse.json();
        resolvedAdminPassword = adminData.adminPassword || 'admin123';
        setAdminPassword(resolvedAdminPassword);
        if (adminData.standardVisoDays !== undefined && Array.isArray(adminData.standardVisoDays)) {
          setStandardVisoDays(adminData.standardVisoDays);
        }
        if (adminData.maxFutureWeeks !== undefined) {
          setMaxFutureWeeks(adminData.maxFutureWeeks);
        }
        if (adminData.regolamento !== undefined) {
          setRegolamento(adminData.regolamento);
          setEditRegolamentoValue(adminData.regolamento);
        }
        if (adminData.events !== undefined) {
          setEvents(adminData.events);
        }
        if (adminData.quotaAmount !== undefined) {
          setQuotaAmount(adminData.quotaAmount);
          setNewQuotaAmount(String(adminData.quotaAmount));
        }
        if (adminData.firstMonthFree !== undefined) {
          setFirstMonthFree(adminData.firstMonthFree);
          setNewFirstMonthFree(adminData.firstMonthFree);
          setNewMemberFirstMonthFree(adminData.firstMonthFree);
        }
        if (adminData.iban !== undefined) {
          setIban(adminData.iban);
          setNewIban(adminData.iban);
        }
        if (adminData.ibanHolder !== undefined) {
          setIbanHolder(adminData.ibanHolder);
          setNewIbanHolder(adminData.ibanHolder);
        }
        if (adminData.paypalUrl !== undefined) {
          setPaypalUrl(adminData.paypalUrl);
          setNewPaypalUrl(adminData.paypalUrl);
        }
        if (adminData.satispayUrl !== undefined) {
          setSatispayUrl(adminData.satispayUrl);
          setNewSatispayUrl(adminData.satispayUrl);
        }
        if (adminData.shakePartyConfig) {
          setShakePartyConfig(adminData.shakePartyConfig);
          setEditShakeDate(adminData.shakePartyConfig.date || '');
          setEditShakeTime(adminData.shakePartyConfig.time || '20:30');
          setEditShakeTitle(adminData.shakePartyConfig.title || 'Shake Party Mensile');
          setEditShakeNotes(adminData.shakePartyConfig.notes || '');
        }
        if (adminData.homConfig) {
          setHomConfig(adminData.homConfig);
          setEditHomTime(adminData.homConfig.time || '20:30');
          setEditHomTitle(adminData.homConfig.title || 'HOM - Herbalife Opportunity Meeting');
          setEditHomNotes(adminData.homConfig.notes || '');
        }
      }

      // Keep admin audit logs synchronized on every data refresh
      if (isAdminMode) {
        fetchBookingLogs(undefined, resolvedAdminPassword);
        if (chronologySlotModal?.slotId) {
          fetchBookingLogs(chronologySlotModal.slotId, resolvedAdminPassword);
        }
      }

      // Fetch pending coach registrations
      const regResponse = await fetch('/api/coach-registrations');
      if (regResponse.ok) {
        const regData = await regResponse.json();
        setPendingRegistrations(regData || []);
      }

      // Fetch notifications
      const notificationsResponse = await fetch('/api/notifications');
      if (notificationsResponse.ok) {
        const notifData = await notificationsResponse.json();
        setNotifications(notifData || []);
      }

      // Fetch payment requests (bank transfer verifications)
      const prResponse = await fetch('/api/payment-requests');
      if (prResponse.ok) {
        const prData = await prResponse.json();
        setPaymentRequests(prData || []);
      }

      // Fetch utilities
      const utilitiesResponse = await fetch('/api/utilities');
      if (utilitiesResponse.ok) {
        const utilData = await utilitiesResponse.json();
        setUtilities(utilData || []);
      }

      // Fetch operator earnings
      const earningsResponse = await fetch('/api/earnings');
      if (earningsResponse.ok) {
        const earnData = await earningsResponse.json();
        setEarnings(earnData || []);
      }

      // Fetch monthly cheques
      const chequesResponse = await fetch('/api/cheques');
      if (chequesResponse.ok) {
        const chequeData = await chequesResponse.json();
        setCheques(chequeData || []);
      }

      // Restores the logged in coach from localStorage if found
      const savedCoachId = localStorage.getItem('wellness_hub_logged_coach_id');
      if (savedCoachId && data.coaches && data.coaches.some((c: Coach) => c.id === savedCoachId)) {
        setCurrentCoachId(savedCoachId);
        setIsLoggedIn(true);
      } else {
        setIsLoggedIn(false);
      }
    } catch (err: any) {
      setErrorMessage(getFriendlyError(err, 'Impossibile connettersi al server. Se stai usando Safari o l\'anteprima in iframe, apri l\'app in una nuova scheda.'));
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [selectedMonday]);

  useEffect(() => {
    // Check query params for Stripe checkout results
    const urlParams = new URLSearchParams(window.location.search);
    const bCoachId = urlParams.get('bookingCoachId');
    if (bCoachId) {
      setBookingCoachId(bCoachId);
    }
    const status = urlParams.get('payment_status');
    const sessionId = urlParams.get('payment_session_id');
    const memberId = urlParams.get('payment_member_id');
    const monthKey = urlParams.get('payment_month_key');

    if (status === 'success' && sessionId && memberId && monthKey) {
      const verifyStripePayment = async () => {
        try {
          const res = await fetch('/api/payments/verify-checkout-session', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ sessionId, memberId, monthKey })
          });
          if (res.ok) {
            setPaymentSuccessMessage(`Pagamento con carta completato con successo! Quota di ${monthKey} registrata.`);
            fetchData(); // reload data to show unblocked status
            setTimeout(() => setPaymentSuccessMessage(''), 8000);
          } else {
            const err = await res.json();
            setErrorMessage('Verifica pagamento fallita: ' + (err.error || 'Errore sconosciuto'));
          }
        } catch (e: any) {
          setErrorMessage('Errore durante la verifica della transazione: ' + e.message);
        }
      };
      verifyStripePayment();
      
      // Clean query parameters from URL to avoid duplicate triggers
      const newUrl = window.location.pathname;
      window.history.replaceState({}, document.title, newUrl);
    } else if (status === 'cancelled') {
      setErrorMessage('Pagamento annullato dal socio.');
      const newUrl = window.location.pathname;
      window.history.replaceState({}, document.title, newUrl);
    }
  }, []);

  useEffect(() => {
    if (selectedMonday) {
      setSelectedCorpoDate(selectedMonday);
      const today = getTodayDateStr();
      const weekEnd = addDaysToDateStr(selectedMonday, 6);
      const isCurrentWeek = today >= selectedMonday && today <= weekEnd;
      setSelectedVisoDate(isCurrentWeek ? today : selectedMonday);
      setMultiSlotDate(isCurrentWeek ? today : selectedMonday);
    }
  }, [selectedMonday]);

  useEffect(() => {
    if (!isAdminMode && activeTab === 'resoconto') {
      setActiveTab('dashboard');
    }
  }, [isAdminMode, activeTab]);

  useEffect(() => {
    if (isLoggedIn && currentCoachId) {
      fetchContacts(currentCoachId);
    } else {
      setContacts([]);
    }
  }, [isLoggedIn, currentCoachId]);

  const getCurrentWeekMonday = () => {
    return getMondayOfWeek();
  };

  const isNextWeekDisabled = () => {
    if (isAdminMode) return false;
    if (maxFutureWeeks === -1) return false;
    if (!selectedMonday) return false;
    const currentMon = getCurrentWeekMonday();
    const [cy, cm, cd] = currentMon.split('-').map(Number);
    const [sy, sm, sd] = selectedMonday.split('-').map(Number);
    const diffDays = Math.round((Date.UTC(sy, sm - 1, sd) - Date.UTC(cy, cm - 1, cd)) / (24 * 60 * 60 * 1000));
    const weeksAhead = Math.round(diffDays / 7);
    return weeksAhead >= maxFutureWeeks;
  };

  // Navigate weeks
  const handlePrevWeek = () => {
    setShowPastVisoDates(false);
    setSelectedMonday(prev => addDaysToDateStr(prev || getMondayOfWeek(), -7));
  };

  const handleNextWeek = () => {
    const nextMonStr = addDaysToDateStr(selectedMonday || getMondayOfWeek(), 7);

    if (!isAdminMode && maxFutureWeeks !== -1) {
      const currentMon = getCurrentWeekMonday();
      const [cy, cm, cd] = currentMon.split('-').map(Number);
      const [ny, nm, nd] = nextMonStr.split('-').map(Number);
      const diffDays = Math.round((Date.UTC(ny, nm - 1, nd) - Date.UTC(cy, cm - 1, cd)) / (24 * 60 * 60 * 1000));
      const weeksAhead = Math.round(diffDays / 7);
      if (weeksAhead > maxFutureWeeks) {
        setErrorMessage(`Impossibile andare oltre: l'amministratore ha bloccato le prenotazioni a un massimo di ${maxFutureWeeks} settiman${maxFutureWeeks === 1 ? 'a' : 'e'} successive.`);
        return;
      }
    }
    setShowPastVisoDates(false);
    setSelectedMonday(nextMonStr);
  };

  const handleResetToCurrentWeek = () => {
    setShowPastVisoDates(false);
    setSelectedMonday(getMondayOfWeek());
  };

  // Admin chronology & audit log helpers
  const formatBookingTimeShort = (ts?: number) => {
    if (!ts) return '';
    try {
      return new Intl.DateTimeFormat('it-IT', {
        timeZone: 'Europe/Rome',
        day: '2-digit',
        month: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).format(new Date(ts));
    } catch {
      return new Date(ts).toLocaleString('it-IT');
    }
  };

  const formatBookingTimeFull = (ts?: number) => {
    if (!ts) return '-';
    try {
      return new Intl.DateTimeFormat('it-IT', {
        timeZone: 'Europe/Rome',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).format(new Date(ts));
    } catch {
      return new Date(ts).toLocaleString('it-IT');
    }
  };

  const formatAuditSlotLabel = (slotId: string) => {
    if (!slotId) return 'Turno sconosciuto';
    const parts = slotId.split('_');
    const type = parts[0];
    const dateStr = parts[1];
    const timeStr = parts[2];
    const dateLabel = dateStr && /^\d{4}-\d{2}-\d{2}$/.test(dateStr)
      ? `${getItalianDayName(dateStr)} ${formatItalianDate(dateStr)}`
      : dateStr || '';
    if (type === 'viso') return `Tratt. Viso • ${dateLabel}${timeStr ? ` ore ${timeStr}` : ''}`;
    if (type === 'corpo') return `Val. Corporea • ${dateLabel}${timeStr ? ` ore ${timeStr}` : ''}`;
    if (type === 'shakeparty') return `Shake Party • ${dateLabel}`;
    if (type === 'hom') return `HOM • ${dateLabel}`;
    return slotId;
  };

  const fetchBookingLogs = async (slotId?: string, overrideAdminPwd?: string) => {
    if (!isAdminMode) return;
    if (slotId) {
      setIsLoadingSlotLogs(true);
      setSlotAuditLogsError('');
    } else {
      setIsLoadingBookingLogs(true);
      setBookingLogsError('');
    }
    try {
      const params = new URLSearchParams();
      params.set('limit', slotId ? '200' : '500');
      params.set('_t', String(Date.now()));
      if (slotId) params.set('slotId', slotId);

      const pwdToUse = overrideAdminPwd ?? adminPassword;
      const response = await fetch(`/api/admin/booking-logs?${params.toString()}`, {
        cache: 'no-store',
        headers: {
          'x-admin-password': pwdToUse,
          'x-coach-id': currentCoachId || ''
        }
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(data.error || 'Impossibile caricare il registro modifiche.');
      }
      const data: BookingAuditLog[] = await response.json();
      if (slotId) {
        setSlotAuditLogs(Array.isArray(data) ? data : []);
      } else {
        setBookingLogs(Array.isArray(data) ? data : []);
      }
    } catch (err: any) {
      const msg = err.message || 'Errore durante il caricamento del registro.';
      if (slotId) {
        setSlotAuditLogsError(msg);
      } else {
        setBookingLogsError(msg);
      }
    } finally {
      if (slotId) {
        setIsLoadingSlotLogs(false);
      } else {
        setIsLoadingBookingLogs(false);
      }
    }
  };

  const openSlotChronologyModal = (slot: SlotSummary) => {
    setChronologySlotModal(slot);
    setChronologyModalTab('order');
    setSlotAuditLogs([]);
    setSlotAuditLogsError('');
    fetchBookingLogs(slot.slotId);
  };

  useEffect(() => {
    if (isAdminMode && showCoachMgmt && adminMgmtTab === 'logs') {
      fetchBookingLogs();
    }
  }, [isAdminMode, showCoachMgmt, adminMgmtTab, adminPassword, currentCoachId]);

  // Add a new guest booking
  const handleAddBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeBookingSlot || !currentCoachId || !newGuestName.trim()) return;
    if (bookingPartySize === 2 && !newSecondGuestName.trim()) return;

    setActionLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slotId: activeBookingSlot.slotId,
          coachId: currentCoachId,
          guestName: newGuestName.trim(),
          secondGuestName: bookingPartySize === 2 ? newSecondGuestName.trim() : '',
          partySize: bookingPartySize,
          notes: newGuestNotes.trim(),
          actorCoachId: currentCoachId,
          isAdminActor: isAdminMode
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Errore durante la prenotazione.');
      }

      await fetchData();
      
      const coachName = coaches.find(c => c.id === currentCoachId)?.name || 'Coach';
      if (bookingPartySize === 2) {
        setSuccessMessage(`Prenotazione per 2 persone completata ("${newGuestName.trim()}" e "${newSecondGuestName.trim()}") con successo per il coach ${coachName}!`);
      } else {
        setSuccessMessage(`Ospite "${newGuestName.trim()}" inserito con successo per il coach ${coachName}!`);
      }
      
      // Reset form & modal
      setNewGuestName('');
      setNewSecondGuestName('');
      setBookingPartySize(1);
      setNewGuestNotes('');
      setActiveBookingSlot(null);
      
      // Auto-clear success message after 4s
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Impossibile completare la prenotazione.');
    } finally {
      setActionLoading(false);
    }
  };

  // Add a new corpo (body evaluation) booking
  const handleAddCorpoBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCorpoDate || !corpoTime || !currentCoachId || !corpoGuestName.trim()) return;

    setActionLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slotId: `corpo_${selectedCorpoDate}_${corpoTime}`,
          coachId: currentCoachId,
          guestName: corpoGuestName.trim(),
          notes: corpoNotes.trim(),
          actorCoachId: currentCoachId,
          isAdminActor: isAdminMode
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Errore durante la prenotazione della valutazione.');
      }

      await fetchData();
      
      const coachName = coaches.find(c => c.id === currentCoachId)?.name || 'Coach';
      setSuccessMessage(`Valutazione per "${corpoGuestName}" inserita alle ${corpoTime} con il coach ${coachName}!`);
      
      // Reset form & close modal
      setCorpoGuestName('');
      setCorpoNotes('');
      setShowCorpoBookingModal(false);
      
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Impossibile completare la prenotazione.');
    } finally {
      setActionLoading(false);
    }
  };

  // Delete a booking
  const handleDeleteBooking = async (bookingId: string, guestName: string, ownerCoachId?: string) => {
    if (!window.confirm(`Sei sicuro di voler annullare la prenotazione per "${guestName}"?`)) {
      return;
    }

    setActionLoading(true);
    setErrorMessage('');
    try {
      const queryCoachId = (isAdminMode && ownerCoachId) ? ownerCoachId : currentCoachId;
      const params = new URLSearchParams({
        coachId: queryCoachId,
        actorCoachId: currentCoachId || '',
        isAdminActor: isAdminMode ? 'true' : 'false'
      });
      const response = await fetch(`/api/bookings/${bookingId}?${params.toString()}`, {
        method: 'DELETE',
        headers: isAdminMode ? { 'x-admin-password': adminPassword } : undefined
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Errore durante la cancellazione.');
      }

      await fetchData();
      setSuccessMessage(`Prenotazione per "${guestName}" annullata.`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Impossibile eliminare la prenotazione.');
    } finally {
      setActionLoading(false);
    }
  };

  // Save Shake Party configuration (Admin)
  const handleSaveShakeConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editShakeDate) {
      setErrorMessage('Seleziona una data per lo Shake Party.');
      return;
    }
    setActionLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const updatedConfig: ShakePartyConfig = {
        date: editShakeDate,
        time: editShakeTime || '20:30',
        title: editShakeTitle.trim() || 'Shake Party Mensile',
        notes: editShakeNotes.trim()
      };
      const response = await fetch('/api/admin/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ shakePartyConfig: updatedConfig })
      });
      if (!response.ok) {
        throw new Error('Errore durante il salvataggio della data Shake Party.');
      }
      setShakePartyConfig(updatedConfig);
      setIsEditingShakeConfig(false);
      setSuccessMessage('Data e dettagli Shake Party salvati con successo!');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Impossibile salvare la configurazione.');
    } finally {
      setActionLoading(false);
    }
  };

  // Save HOM configuration (Admin)
  const handleSaveHomConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const updatedConfig: HomConfig = {
        time: editHomTime || '20:30',
        title: editHomTitle.trim() || 'HOM - Herbalife Opportunity Meeting',
        notes: editHomNotes.trim()
      };
      const response = await fetch('/api/admin/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ homConfig: updatedConfig })
      });
      if (!response.ok) {
        throw new Error('Errore durante il salvataggio dei dettagli HOM.');
      }
      setHomConfig(updatedConfig);
      setIsEditingHomConfig(false);
      setSuccessMessage('Orario e note evento HOM salvati con successo!');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Impossibile salvare la configurazione.');
    } finally {
      setActionLoading(false);
    }
  };

  // Book a place for Shake Party
  const handleBookShakeParty = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!shakePartyConfig.date) {
      setErrorMessage("La data per lo Shake Party non è ancora stata impostata dall'amministratore.");
      return;
    }
    if (!currentCoachId) {
      setErrorMessage('Seleziona un Coach prima di effettuare la prenotazione.');
      return;
    }
    if (!shakeGuestName.trim()) return;
    if (shakePartySize === 2 && !shakeSecondGuestName.trim()) return;

    setIsBookingShake(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const slotId = `shakeparty_${shakePartyConfig.date}`;
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slotId,
          coachId: currentCoachId,
          guestName: shakeGuestName.trim(),
          secondGuestName: shakePartySize === 2 ? shakeSecondGuestName.trim() : '',
          partySize: shakePartySize,
          notes: shakeNotes.trim(),
          actorCoachId: currentCoachId,
          isAdminActor: isAdminMode
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Errore durante la prenotazione.');
      }

      await fetchData();

      const coachName = coaches.find(c => c.id === currentCoachId)?.name || 'Coach';
      if (shakePartySize === 2) {
        setSuccessMessage(`Postazioni Shake Party prenotate per "${shakeGuestName.trim()}" e "${shakeSecondGuestName.trim()}" per il coach ${coachName}!`);
      } else {
        setSuccessMessage(`Postazione Shake Party prenotata per "${shakeGuestName.trim()}" per il coach ${coachName}!`);
      }

      setShakeGuestName('');
      setShakeSecondGuestName('');
      setShakePartySize(1);
      setShakeNotes('');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Impossibile completare la prenotazione Shake Party.');
    } finally {
      setIsBookingShake(false);
    }
  };

  // Book a place for HOM (Next Tuesday)
  const handleBookHom = async (e: React.FormEvent) => {
    e.preventDefault();
    const homTuesdayDate = getNextTuesday();
    if (!currentCoachId) {
      setErrorMessage('Seleziona un Coach prima di effettuare la prenotazione.');
      return;
    }
    if (!homGuestName.trim()) return;
    if (homPartySize === 2 && !homSecondGuestName.trim()) return;

    setIsBookingHom(true);
    setErrorMessage('');
    setSuccessMessage('');

    try {
      const slotId = `hom_${homTuesdayDate}`;
      const response = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          slotId,
          coachId: currentCoachId,
          guestName: homGuestName.trim(),
          secondGuestName: homPartySize === 2 ? homSecondGuestName.trim() : '',
          partySize: homPartySize,
          notes: homNotes.trim(),
          actorCoachId: currentCoachId,
          isAdminActor: isAdminMode
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Errore durante la prenotazione.');
      }

      await fetchData();

      const coachName = coaches.find(c => c.id === currentCoachId)?.name || 'Coach';
      if (homPartySize === 2) {
        setSuccessMessage(`Postazioni HOM prenotate per "${homGuestName.trim()}" e "${homSecondGuestName.trim()}" per il coach ${coachName}!`);
      } else {
        setSuccessMessage(`Postazione HOM prenotata per "${homGuestName.trim()}" per il coach ${coachName}!`);
      }

      setHomGuestName('');
      setHomSecondGuestName('');
      setHomPartySize(1);
      setHomNotes('');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Impossibile completare la prenotazione HOM.');
    } finally {
      setIsBookingHom(false);
    }
  };

  // Save edited guest name
  const handleSaveBookingName = async (bookingId: string, ownerCoachId?: string) => {
    if (!editingGuestName.trim()) return;

     // Pre-check payment status
     const coachIdToCheck = ownerCoachId || currentCoachId;
     const checkResult = checkCoachPaymentStatus(coachIdToCheck);
     if (checkResult && checkResult.status === 'blocked') {
       setErrorMessage(`Socio non in regola con il pagamento: "${checkResult.member.name}" (associato al coach) non ha versato la quota di ${checkResult.monthLabel}.`);
       return;
     }

    setActionLoading(true);
    setErrorMessage('');
    try {
      const requesterCoachId = (isAdminMode && ownerCoachId) ? ownerCoachId : currentCoachId;
      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          ...(isAdminMode ? { 'x-admin-password': adminPassword } : {})
        },
        body: JSON.stringify({
          guestName: editingGuestName.trim(),
          requesterCoachId,
          actorCoachId: currentCoachId,
          isAdminActor: isAdminMode
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Errore durante la modifica.');
      }

      await fetchData();
      setSuccessMessage('Nome ospite modificato con successo!');
      setEditingBookingId(null);
      setEditingGuestName('');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Impossibile modificare il nome dell\'ospite.');
    } finally {
      setActionLoading(false);
    }
  };

  // Add a custom flexible weekly slot
  const handleAddCustomSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customSlotDate || !customSlotTime) return;

    setActionLoading(true);
    setErrorMessage('');
    try {
      const response = await fetch('/api/slots', {
        method: 'POST',
        headers: getPrivilegedHeaders(),
        body: JSON.stringify({
          treatmentType: customSlotType,
          date: customSlotDate,
          time: customSlotTime
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Errore durante la creazione del turno flessibile.');
      }

      await fetchData();
      setSuccessMessage('Nuovo turno flessibile settimanale aggiunto con successo!');
      setShowCustomSlotModal(false);
      
      // Reset custom slot fields
      setCustomSlotDate('');
      setCustomSlotTime('15:00');
      
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Impossibile aggiungere il turno.');
    } finally {
      setActionLoading(false);
    }
  };

  const standardDayHourList = [
    '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00',
    '15:30', '16:00', '16:30', '17:00', '17:30', '18:00', '18:30',
    '19:00', '19:30', '20:00', '20:30'
  ];

  const handleToggleMultiTime = (time: string, defaultType: 'fisso' | 'extra' = 'fisso') => {
    setSelectedMultiTimes(prev => {
      const exists = prev.find(t => t.time === time);
      if (exists) {
        return prev.filter(t => t.time !== time);
      } else {
        return [...prev, { time, slotType: defaultType }].sort((a, b) => a.time.localeCompare(b.time));
      }
    });
  };

  const handleChangeMultiSlotType = (time: string, newType: 'fisso' | 'extra') => {
    setSelectedMultiTimes(prev => prev.map(t => t.time === time ? { ...t, slotType: newType } : t));
  };

  const handleApplyPreset = (preset: 'pomeriggio' | 'mattina' | 'giornata' | 'none') => {
    if (preset === 'none') {
      setSelectedMultiTimes([]);
      return;
    }
    if (preset === 'pomeriggio') {
      setSelectedMultiTimes([
        { time: '15:00', slotType: 'fisso' },
        { time: '17:00', slotType: 'fisso' },
        { time: '19:00', slotType: 'fisso' }
      ]);
    } else if (preset === 'mattina') {
      setSelectedMultiTimes([
        { time: '09:00', slotType: 'extra' },
        { time: '10:30', slotType: 'extra' },
        { time: '12:00', slotType: 'extra' }
      ]);
    } else if (preset === 'giornata') {
      setSelectedMultiTimes([
        { time: '09:30', slotType: 'extra' },
        { time: '11:00', slotType: 'extra' },
        { time: '15:00', slotType: 'fisso' },
        { time: '17:00', slotType: 'fisso' },
        { time: '19:00', slotType: 'fisso' }
      ]);
    }
  };

  const handleSetAllSelectedType = (type: 'fisso' | 'extra') => {
    setSelectedMultiTimes(prev => prev.map(t => ({ ...t, slotType: type })));
  };

  const handleAddCustomTimeInput = () => {
    const trimmed = customMultiTimeInput.trim();
    if (!trimmed) return;
    if (!/^\d{2}:\d{2}$/.test(trimmed)) {
      setErrorMessage('Formato orario non valido. Usa HH:MM (es. 16:15)');
      return;
    }
    if (!selectedMultiTimes.some(t => t.time === trimmed)) {
      setSelectedMultiTimes(prev => [...prev, { time: trimmed, slotType: 'extra' }].sort((a, b) => a.time.localeCompare(b.time)));
    }
    setCustomMultiTimeInput('');
  };

  // Add multiple slots for a day in a single action
  const handleAddMultiSlots = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!multiSlotDate) {
      setErrorMessage('Seleziona la data per i turni.');
      return;
    }
    if (selectedMultiTimes.length === 0) {
      setErrorMessage('Seleziona almeno un orario da aggiungere per questa giornata.');
      return;
    }

    setActionLoading(true);
    setErrorMessage('');
    try {
      const response = await fetch('/api/slots/batch', {
        method: 'POST',
        headers: getPrivilegedHeaders(),
        body: JSON.stringify({
          slots: selectedMultiTimes.map(item => ({
            treatmentType: multiSlotTreatment,
            date: multiSlotDate,
            time: item.time,
            slotType: item.slotType
          }))
        })
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Errore durante la creazione dei turni.');
      }

      const resData = await response.json();
      await fetchData();
      setSelectedVisoDate(multiSlotDate);
      setVisoViewMode('single');
      setShowMultiSlotModal(false);
      setSuccessMessage(`${resData.count || selectedMultiTimes.length} turni salvati con successo per ${formatItalianDate(multiSlotDate)}!`);
      setSelectedMultiTimes([]);
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Impossibile aggiungere i turni.');
    } finally {
      setActionLoading(false);
    }
  };

  // Toggle existing slot between Fisso and Extra
  const handleToggleSlotType = async (slotId: string, currentType?: 'fisso' | 'extra') => {
    const newType = (currentType || 'fisso') === 'fisso' ? 'extra' : 'fisso';
    try {
      setActionLoading(true);
      const res = await fetch(`/api/slots/${encodeURIComponent(slotId)}/type`, {
        method: 'PATCH',
        headers: getPrivilegedHeaders(),
        body: JSON.stringify({ slotType: newType })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Impossibile aggiornare la tipologia di turno');
      }
      await fetchData();
      setSuccessMessage(`Turno aggiornato come: Turno ${newType === 'fisso' ? 'Fisso' : 'Extra'}`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Errore durante l\'aggiornamento del turno');
    } finally {
      setActionLoading(false);
    }
  };

  // Delete a custom slot (and bookings)
  const handleDeleteCustomSlot = async (slotId: string, info: string) => {
    if (!window.confirm(`Sei sicuro di voler eliminare il turno flessibile delle ${info}? Saranno eliminate anche tutte le prenotazioni ad esso collegate.`)) {
      return;
    }

    setActionLoading(true);
    setErrorMessage('');
    try {
      const response = await fetch(`/api/slots/${slotId}`, {
        method: 'DELETE',
        headers: getPrivilegedHeaders()
      });

      if (!response.ok) {
        throw new Error('Errore durante la rimozione del turno.');
      }

      await fetchData();
      setSuccessMessage('Turno flessibile rimosso.');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Impossibile eliminare il turno.');
    } finally {
      setActionLoading(false);
    }
  };

  // Delete all slots for an entire day
  const handleDeleteWholeDay = async (dateStr: string) => {
    const formatted = formatItalianDate(dateStr);
    const dayName = getItalianDayName(dateStr);
    if (!window.confirm(`Sei sicuro di voler eliminare TUTTI i turni di ${dayName} ${formatted}? Verranno rimossi i turni e le relative prenotazioni per questa giornata.`)) {
      return;
    }

    setActionLoading(true);
    setErrorMessage('');
    try {
      const response = await fetch(`/api/slots/day/${dateStr}?treatmentType=viso`, {
        method: 'DELETE',
        headers: getPrivilegedHeaders()
      });

      if (!response.ok) {
        throw new Error('Errore durante la rimozione dei turni del giorno.');
      }

      await fetchData();
      setSuccessMessage(`Tutti i turni di ${dayName} ${formatted} sono stati rimossi.`);
      setTimeout(() => setSuccessMessage(''), 3500);
    } catch (err: any) {
      setErrorMessage(err.message || 'Impossibile eliminare i turni della giornata.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginSelectedCoach) return;

    if (isSettingInitialPin) {
      if (loginPinInput.length !== 4) {
        setErrorMessage('Il PIN deve essere composto esattamente da 4 cifre.');
        return;
      }
      setActionLoading(true);
      setErrorMessage('');
      try {
        const response = await fetch(`/api/coaches/${loginSelectedCoach.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            pin: loginPinInput
          })
        });

        if (!response.ok) {
          throw new Error('Errore durante l\'impostazione del PIN.');
        }

        await fetchData();
        localStorage.setItem('wellness_hub_logged_coach_id', loginSelectedCoach.id);
        setCurrentCoachId(loginSelectedCoach.id);
        setIsLoggedIn(true);
        setLoginSelectedCoach(null);
        setLoginPinInput('');
        setIsSettingInitialPin(false);
        setSuccessMessage(`Benvenuto ${loginSelectedCoach.name}! Il tuo PIN di sicurezza è stato impostato con successo.`);
        setTimeout(() => setSuccessMessage(''), 3000);
      } catch (err: any) {
        setErrorMessage(err.message || 'Impossibile salvare il PIN.');
      } finally {
        setActionLoading(false);
      }
    } else {
      if (loginSelectedCoach.pin === loginPinInput) {
        localStorage.setItem('wellness_hub_logged_coach_id', loginSelectedCoach.id);
        setCurrentCoachId(loginSelectedCoach.id);
        setIsLoggedIn(true);
        setLoginSelectedCoach(null);
        setLoginPinInput('');
        setSuccessMessage(`Accesso effettuato! Benvenuto ${loginSelectedCoach.name}.`);
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        setErrorMessage('PIN non valido. Riprova.');
      }
    }
  };

  // Switch coach after PIN verification
  const handleCoachSelect = (c: Coach) => {
    if (c.id === currentCoachId) return;
    
    // Bypass PIN check if we are in admin mode OR if the target coach has no pin configured
    if (isAdminMode || !c.pin) {
      setCurrentCoachId(c.id);
      return;
    }

    // Require PIN verify
    setPendingCoachId(c.id);
    setPinInput('');
    setShowPinVerifyModal(true);
  };

  const handlePinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingCoachId) return;

    const targetCoach = coaches.find(c => c.id === pendingCoachId);
    if (targetCoach && targetCoach.pin === pinInput) {
      setCurrentCoachId(pendingCoachId);
      setShowPinVerifyModal(false);
      setPendingCoachId(null);
      setPinInput('');
      setSuccessMessage(`Operazione come ${targetCoach.name} autorizzata!`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } else {
      setErrorMessage('PIN non valido. Riprova.');
    }
  };

  const handleAdminLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPasswordInput === adminPassword) {
      setIsAdminMode(true);
      setShowAdminLoginModal(false);
      setAdminPasswordInput('');
      setSuccessMessage('Sei entrato in Modalità Amministratore! Ora puoi gestire le utenze e i turni.');
      setTimeout(() => setSuccessMessage(''), 4000);
    } else {
      setErrorMessage('Password Amministratore errata.');
    }
  };

  const handleCoachRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const response = await fetch('/api/coach-registrations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName,
          phone: regPhone,
          email: regEmail,
          sponsorName: regSponsor
        })
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Errore durante la registrazione.');
      }
      setSuccessMessage('Richiesta inviata con successo! Un amministratore la valuterà a breve.');
      setTimeout(() => setSuccessMessage(''), 6000);
      
      // Reset form & close
      setRegName('');
      setRegPhone('');
      setRegEmail('');
      setRegSponsor('');
      setShowCoachRegisterModal(false);
      
      // Fetch latest registrations
      await fetchData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Impossibile inviare la richiesta.');
      setTimeout(() => setErrorMessage(''), 4000);
    } finally {
      setActionLoading(false);
    }
  };

  const handleApproveRegistration = async (id: string, color: string, pin: string) => {
    setActionLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const response = await fetch(`/api/coach-registrations/${id}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ color, pin })
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Impossibile approvare la richiesta.');
      }
      setSuccessMessage('Coach approvato e aggiunto con successo!');
      setTimeout(() => setSuccessMessage(''), 4000);
      await fetchData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Errore durante l\'approvazione.');
      setTimeout(() => setErrorMessage(''), 4000);
    } finally {
      setActionLoading(false);
    }
  };

  const startEditingCoach = (coach: Coach) => {
    setEditCoachName(coach.name || '');
    setEditCoachPhone(coach.phone || '');
    setEditCoachEmail(coach.email || '');
    setEditCoachSponsorName(coach.sponsorName || '');
    setEditCoachPin(coach.pin || '');
    setEditCoachStatus(coach.status || 'Distributore');
    setIsEditingCoach(true);
  };

  const handleUpdateCoach = async (coachId: string) => {
    setActionLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const response = await fetch(`/api/coaches/${coachId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: editCoachName.trim(),
          phone: editCoachPhone.trim(),
          email: editCoachEmail.trim(),
          sponsorName: editCoachSponsorName.trim(),
          pin: editCoachPin.trim(),
          status: editCoachStatus
        })
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Impossibile aggiornare i dati del coach.');
      }
      
      const updatedCoach = await response.json();
      setSelectedCoachForDetails(updatedCoach);
      setIsEditingCoach(false);
      
      setSuccessMessage('Anagrafica del coach aggiornata con successo!');
      setTimeout(() => setSuccessMessage(''), 4000);
      
      await fetchData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Errore durante l\'aggiornamento.');
      setTimeout(() => setErrorMessage(''), 4000);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectRegistration = async (id: string) => {
    if (!window.confirm('Sei sicuro di voler rifiutare questa richiesta di registrazione?')) return;
    setActionLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const response = await fetch(`/api/coach-registrations/${id}/reject`, {
        method: 'POST'
      });
      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Impossibile rifiutare la richiesta.');
      }
      setSuccessMessage('Richiesta di registrazione rifiutata.');
      setTimeout(() => setSuccessMessage(''), 4000);
      await fetchData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Errore durante il rifiuto.');
      setTimeout(() => setErrorMessage(''), 4000);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveRegolamento = async (text: string) => {
    if (!isAdminMode) {
      setErrorMessage("Solo l'amministratore può modificare il regolamento.");
      setTimeout(() => setErrorMessage(''), 4000);
      return;
    }
    setActionLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const response = await fetch('/api/admin/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ regolamento: text })
      });
      if (!response.ok) {
        throw new Error("Errore durante il salvataggio del regolamento.");
      }
      setRegolamento(text);
      setIsEditingRegolamento(false);
      setSuccessMessage('Regolamento salvato con successo!');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setErrorMessage(err.message || "Impossibile salvare il regolamento.");
      setTimeout(() => setErrorMessage(''), 4000);
    } finally {
      setActionLoading(false);
    }
  };

  const handleAcceptRegolamento = async (coachId: string) => {
    setActionLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    try {
      const response = await fetch(`/api/coaches/${coachId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ acceptedRules: true })
      });
      if (!response.ok) {
        throw new Error("Errore durante l'accettazione del regolamento.");
      }
      
      // Update local coaches state
      setCoaches(prev => prev.map(c => c.id === coachId ? { ...c, acceptedRules: true } : c));
      setSuccessMessage('Regolamento accettato con successo!');
      setTimeout(() => setSuccessMessage(''), 4000);
      setRulesAcceptedCheckbox(false);
    } catch (err: any) {
      setErrorMessage(err.message || "Impossibile accettare il regolamento.");
      setTimeout(() => setErrorMessage(''), 4000);
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveEvent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdminMode) {
      setErrorMessage("Solo l'amministratore può modificare gli eventi.");
      setTimeout(() => setErrorMessage(''), 4000);
      return;
    }
    if (!eventFormTitle.trim() || !eventFormDate) return;
    
    setActionLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    
    const newEvent: EventItem = {
      id: editingEventId || 'event_' + Date.now(),
      title: eventFormTitle.trim(),
      date: eventFormDate,
      time: eventFormTime,
      endTime: eventFormEndTime || undefined,
      location: eventFormLocation.trim(),
      description: eventFormDescription.trim()
    };
    
    let updatedEvents = [...events];
    if (editingEventId) {
      updatedEvents = updatedEvents.map(ev => ev.id === editingEventId ? newEvent : ev);
    } else {
      updatedEvents.push(newEvent);
    }
    
    // Sort events by date & time
    updatedEvents.sort((a, b) => {
      const dateTimeA = `${a.date}T${a.time || '00:00'}`;
      const dateTimeB = `${b.date}T${b.time || '00:00'}`;
      return dateTimeA.localeCompare(dateTimeB);
    });
    
    try {
      const response = await fetch('/api/admin/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ events: updatedEvents })
      });
      if (!response.ok) {
        throw new Error("Errore durante il salvataggio dell'evento.");
      }
      setEvents(updatedEvents);
      setShowEventFormModal(false);
      setEventFormTitle('');
      setEventFormDate('');
      setEventFormTime('20:00');
      setEventFormEndTime('');
      setEventFormLocation('');
      setEventFormDescription('');
      setEditingEventId(null);
      setSuccessMessage('Evento salvato con successo!');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setErrorMessage(err.message || "Impossibile salvare l'evento.");
      setTimeout(() => setErrorMessage(''), 4000);
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteEvent = async (eventId: string) => {
    if (!isAdminMode) {
      setErrorMessage("Solo l'amministratore può eliminare gli eventi.");
      setTimeout(() => setErrorMessage(''), 4000);
      return;
    }
    if (!window.confirm('Sei sicuro di voler eliminare questo evento?')) return;
    
    setActionLoading(true);
    setErrorMessage('');
    setSuccessMessage('');
    
    const updatedEvents = events.filter(ev => ev.id !== eventId);
    try {
      const response = await fetch('/api/admin/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ events: updatedEvents })
      });
      if (!response.ok) {
        throw new Error("Errore durante l'eliminazione dell'evento.");
      }
      setEvents(updatedEvents);
      setSuccessMessage('Evento eliminato con successo!');
      setTimeout(() => setSuccessMessage(''), 4000);
    } catch (err: any) {
      setErrorMessage(err.message || "Impossibile eliminare l'evento.");
      setTimeout(() => setErrorMessage(''), 4000);
    } finally {
      setActionLoading(false);
    }
  };

  const handleEditCoachSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCoachId || !editingCoachName.trim()) return;

    setActionLoading(true);
    setErrorMessage('');
    try {
      const response = await fetch(`/api/coaches/${editingCoachId}`, {
        method: 'PUT',
        headers: getPrivilegedHeaders(),
        body: JSON.stringify({
          name: editingCoachName.trim(),
          color: editingCoachColor,
          pin: editingCoachPin.trim(),
          isAdmin: editingCoachIsAdmin,
          canCreateSlots: editingCoachCanCreateSlots
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Errore durante il salvataggio delle modifiche.');
      }

      await fetchData();
      setEditingCoachId(null);
      setSuccessMessage('Modifiche dell\'utenza salvate con successo!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Impossibile aggiornare il coach.');
    } finally {
      setActionLoading(false);
    }
  };

  // Quick 1-click toggle for delegating slot-creation permission ONLY (without admin rights)
  const handleToggleCoachSlotPermission = async (coach: Coach) => {
    setActionLoading(true);
    setErrorMessage('');
    const nextValue = !coach.canCreateSlots;
    try {
      const response = await fetch(`/api/coaches/${coach.id}`, {
        method: 'PUT',
        headers: getPrivilegedHeaders(),
        body: JSON.stringify({ canCreateSlots: nextValue })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Impossibile aggiornare l'autorizzazione turni.");
      }

      await fetchData();
      setSuccessMessage(
        nextValue
          ? `${coach.name} ora è autorizzato a inserire nuovi turni di prenotazione.`
          : `Autorizzazione inserimento turni revocata a ${coach.name}.`
      );
      setTimeout(() => setSuccessMessage(''), 3500);
    } catch (err: any) {
      setErrorMessage(err.message || "Impossibile aggiornare l'autorizzazione turni.");
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveSlotRestrictions = async (slotId: string, allowedCoachIds: string[]) => {
    setActionLoading(true);
    setErrorMessage('');
    try {
      const response = await fetch('/api/slots/restrictions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ slotId, allowedCoachIds })
      });
      if (!response.ok) {
        throw new Error('Errore nel salvataggio delle restrizioni.');
      }
      const data = await response.json();
      setSlotRestrictions(data.slotRestrictions || {});
      setShowSlotRestrictionModal(null);
      setSuccessMessage('Restrizioni di visibilità salvate per questo turno!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Impossibile salvare le restrizioni.');
    } finally {
      setActionLoading(false);
    }
  };

  // Operator Earnings Handlers
  const handleSaveEarning = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentCoachId) {
      alert('Seleziona prima il tuo profilo operatore per inserire un guadagno.');
      return;
    }
    const numAmount = parseFloat(earningInputAmount);
    if (isNaN(numAmount) || numAmount < 0) {
      alert('Inserisci un importo valido (maggiore o uguale a 0).');
      return;
    }

    setIsSavingEarning(true);
    try {
      const response = await fetch('/api/earnings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          coachId: currentCoachId,
          date: earningInputDate,
          amount: numAmount,
          type: earningInputType
        })
      });

      if (!response.ok) {
        throw new Error('Errore durante il salvataggio del guadagno.');
      }

      const result = await response.json();
      if (result.success && result.earnings) {
        setEarnings(result.earnings);
        setEarningInputAmount('');
        setSuccessMessage('Guadagno salvato con successo!');
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    } catch (err: any) {
      alert(err.message || 'Errore di connessione durante il salvataggio.');
    } finally {
      setIsSavingEarning(false);
    }
  };

  const handleDeleteEarning = async (id: string) => {
    if (!window.confirm('Sei sicuro di voler eliminare questo record di guadagno?')) {
      return;
    }

    try {
      const response = await fetch(`/api/earnings/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Errore durante l\'eliminazione del guadagno.');
      }

      const result = await response.json();
      if (result.success && result.earnings) {
        setEarnings(result.earnings);
        setSuccessMessage('Guadagno eliminato con successo!');
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    } catch (err: any) {
      alert(err.message || 'Errore di connessione durante l\'eliminazione.');
    }
  };

  const handleSaveCheque = async (yearMonth: string, amount: number) => {
    if (!currentCoachId) {
      alert('Seleziona prima il tuo profilo operatore per inserire un assegno.');
      return;
    }
    setIsSavingCheque(true);
    try {
      const response = await fetch('/api/cheques', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          coachId: currentCoachId,
          yearMonth,
          amount
        })
      });

      if (!response.ok) {
        throw new Error('Errore durante il salvataggio dell\'assegno.');
      }

      const result = await response.json();
      if (result.success && result.cheques) {
        setCheques(result.cheques);
        setEditingChequeMonth(null);
        setChequeInputAmount('');
        setSuccessMessage('Importo assegno aggiornato con successo!');
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    } catch (err: any) {
      alert(err.message || 'Errore di connessione durante il salvataggio dell\'assegno.');
    } finally {
      setIsSavingCheque(false);
    }
  };

  const fetchContacts = async (coachId?: string) => {
    const targetCoachId = coachId || currentCoachId;
    if (!targetCoachId) {
      setContacts([]);
      return;
    }
    try {
      const response = await fetch(`/api/contacts?coachId=${targetCoachId}`);
      if (response.ok) {
        const data = await response.json();
        setContacts(data || []);
      }
    } catch (err) {
      console.error('Errore nel caricamento dei contatti', err);
    }
  };

  const handleSaveContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentCoachId) {
      alert('Effettua prima l\'accesso come operatore.');
      return;
    }
    if (!newContactName.trim()) {
      alert('Il nome del contatto è obbligatorio.');
      return;
    }

    setIsSavingContact(true);
    try {
      const response = await fetch('/api/contacts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          id: editingContactId || undefined,
          coachId: currentCoachId,
          contactName: newContactName.trim(),
          phone: newContactPhone.trim(),
          skinDate: newContactSkinDate,
          evaluation: !!newContactEvaluation,
          activityInfo: !!newContactActivityInfo,
          sport: !!newContactSport,
          smartboxTagliando: !!newContactSmartboxTagliando,
          productsPurchased: newContactProducts.trim(),
          notes: newContactNotes.trim(),
          hasReminder: !!newContactHasReminder,
          reminderDays: newContactHasReminder ? Number(newContactReminderDays) : undefined,
          reminderDate: newContactHasReminder ? newContactReminderDate : '',
          reminderNote: newContactHasReminder ? newContactReminderNote.trim() : ''
        })
      });

      if (!response.ok) {
        throw new Error('Errore nel salvataggio del contatto.');
      }

      const result = await response.json();
      if (result.success) {
        // reload
        await fetchContacts(currentCoachId);
        
        // Reset states
        setNewContactName('');
        setNewContactPhone('');
        setNewContactSkinDate(getTodayDateStr());
        setNewContactEvaluation(false);
        setNewContactActivityInfo(false);
        setNewContactSport(false);
        setNewContactSmartboxTagliando(false);
        setNewContactProducts('');
        setNewContactNotes('');
        setNewContactHasReminder(false);
        setNewContactReminderDays(7);
        setNewContactReminderDate(addDaysToDateStr(getTodayDateStr(), 7));
        setNewContactReminderNote('Follow-up contatto e feedback');
        setEditingContactId(null);
        setMobileContactsTab('list');
        
        setSuccessMessage(editingContactId ? 'Contatto aggiornato con successo!' : 'Contatto aggiunto con successo!');
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    } catch (err: any) {
      alert(err.message || 'Errore durante il salvataggio.');
    } finally {
      setIsSavingContact(false);
    }
  };

  const handleDeleteContact = async (id: string) => {
    if (!window.confirm('Sei sicuro di voler eliminare questo contatto?')) return;
    try {
      const response = await fetch(`/api/contacts/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        await fetchContacts(currentCoachId || undefined);
        setSuccessMessage('Contatto eliminato con successo!');
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        throw new Error('Errore durante l\'eliminazione.');
      }
    } catch (err: any) {
      alert(err.message || 'Impossibile eliminare il contatto.');
    }
  };

  const handleEditContactClick = (contact: Contact) => {
    setEditingContactId(contact.id);
    setMobileContactsTab('form');
    setNewContactName(contact.contactName);
    setNewContactPhone(contact.phone || '');
    setNewContactSkinDate(contact.skinDate);
    setNewContactEvaluation(contact.evaluation);
    setNewContactActivityInfo(contact.activityInfo);
    setNewContactSport(contact.sport);
    setNewContactSmartboxTagliando(!!contact.smartboxTagliando);
    setNewContactProducts(contact.productsPurchased);
    setNewContactNotes(contact.notes);
    setNewContactHasReminder(!!contact.hasReminder);
    setNewContactReminderDays(contact.reminderDays || 7);
    if (contact.reminderDate) {
      setNewContactReminderDate(contact.reminderDate);
    } else {
      setNewContactReminderDate(addDaysToDateStr(getTodayDateStr(), contact.reminderDays || 7));
    }
    setNewContactReminderNote(contact.reminderNote || 'Follow-up contatto e feedback');
  };

  const handleCancelContactEdit = () => {
    setEditingContactId(null);
    setMobileContactsTab('list');
    setNewContactName('');
    setNewContactPhone('');
    setNewContactSkinDate(getTodayDateStr());
    setNewContactEvaluation(false);
    setNewContactActivityInfo(false);
    setNewContactSport(false);
    setNewContactSmartboxTagliando(false);
    setNewContactProducts('');
    setNewContactNotes('');
    setNewContactHasReminder(false);
    setNewContactReminderDays(7);
    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 7);
    setNewContactReminderDate(nextWeek.toISOString().split('T')[0]);
    setNewContactReminderNote('Follow-up contatto e feedback');
  };

  const handlePatchReminder = async (contactId: string, updates: { 
    completed?: boolean; 
    snoozeDays?: number; 
    reminderDate?: string; 
    reminderDays?: number; 
    reminderNote?: string; 
    hasReminder?: boolean;
    removeReminder?: boolean;
  }) => {
    try {
      const response = await fetch(`/api/contacts/${contactId}/reminder`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      if (response.ok) {
        const data = await response.json();
        await fetchContacts(currentCoachId || undefined);
        if (selectedContactForDetail && selectedContactForDetail.id === contactId) {
          if (data.contact) {
            setSelectedContactForDetail(data.contact);
          }
        }
        const msg = updates.completed 
          ? 'Promemoria segnato come completato!' 
          : updates.snoozeDays 
          ? `Promemoria posticipato di ${updates.snoozeDays} giorni!` 
          : updates.removeReminder 
          ? 'Promemoria rimosso.' 
          : 'Promemoria aggiornato con successo!';
        setSuccessMessage(msg);
        setTimeout(() => setSuccessMessage(''), 3000);
      } else {
        throw new Error('Errore durante l\'aggiornamento del promemoria');
      }
    } catch (err: any) {
      alert(err.message || 'Errore aggiornamento promemoria.');
    }
  };

  // Member & Payment Management Handlers
  const handleAddMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim()) return;
    setActionLoading(true);
    setErrorMessage('');
    try {
      const response = await fetch('/api/members', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          name: newMemberName.trim(),
          coachId: newMemberCoachId || undefined,
          quotaAmount: newMemberQuota ? Number(newMemberQuota) : undefined,
          firstMonthFree: newMemberFirstMonthFree
        })
      });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Errore durante l\'aggiunta del socio.');
      }
      const created = await response.json();
      setMembers(prev => [...prev, created]);
      setNewMemberName('');
      setNewMemberCoachId('');
      setNewMemberQuota('');
      setNewMemberFirstMonthFree(firstMonthFree);
      setSuccessMessage(`Socio "${created.name}" aggiunto correttamente.`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(getFriendlyError(err, 'Errore durante l\'aggiunta del socio. Se stai usando Safari o l\'anteprima in iframe, aprilo in una nuova scheda.'));
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateMemberCoach = async (member: Member, coachId: string) => {
    setActionLoading(true);
    setErrorMessage('');
    try {
      const response = await fetch(`/api/members/${member.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          coachId: coachId || null
        })
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Errore durante l\'aggiornamento del coach.');
      }
      const updatedMember = await response.json();
      setMembers(prev => prev.map(m => m.id === member.id ? updatedMember : m));
      setSuccessMessage(`Coach associato aggiornato per ${member.name}.`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Errore durante l\'aggiornamento.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleUpdateMemberQuota = async (member: Member, amount: number | undefined) => {
    // Optimistic update
    setMembers(prev => prev.map(m => {
      if (m.id === member.id) {
        return {
          ...m,
          quotaAmount: amount
        };
      }
      return m;
    }));

    setErrorMessage('');
    try {
      const response = await fetch(`/api/members/${member.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          quotaAmount: amount !== undefined ? amount : null
        })
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Errore durante l\'aggiornamento della quota.');
      }
      const updatedMember = await response.json();
      setMembers(prev => prev.map(m => m.id === member.id ? updatedMember : m));
      setSuccessMessage(`Quota mensile aggiornata per ${member.name}.`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      // Revert optimistic update
      setMembers(prev => prev.map(m => {
        if (m.id === member.id) {
          return {
            ...m,
            quotaAmount: member.quotaAmount
          };
        }
        return m;
      }));
      setErrorMessage(err.message || 'Errore durante l\'aggiornamento.');
    }
  };

  const handleToggleMemberFirstMonthFree = async (member: Member) => {
    const isCurrentlyFree = member.firstMonthFree !== false;
    const newStatus = !isCurrentlyFree;
    const regMonth = getMemberRegistrationMonth(member);

    // Optimistic update
    setMembers(prev => prev.map(m => {
      if (m.id === member.id) {
        return {
          ...m,
          firstMonthFree: newStatus,
          payments: {
            ...(m.payments || {}),
            [regMonth]: newStatus ? true : false
          }
        };
      }
      return m;
    }));

    setErrorMessage('');
    try {
      const response = await fetch(`/api/members/${member.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          firstMonthFree: newStatus,
          payments: {
            [regMonth]: newStatus ? true : false
          }
        })
      });
      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || "Errore durante l'aggiornamento del primo mese.");
      }
      const updatedMember = await response.json();
      setMembers(prev => prev.map(m => m.id === member.id ? updatedMember : m));
      setSuccessMessage(
        newStatus 
          ? `1° Mese impostato come OMAGGIO (Gratis) per "${member.name}".`
          : `1° Mese impostato come DA PAGARE per "${member.name}".`
      );
      setTimeout(() => setSuccessMessage(''), 3500);
    } catch (err: any) {
      // Revert optimistic update
      setMembers(prev => prev.map(m => m.id === member.id ? member : m));
      setErrorMessage(err.message || "Errore durante l'aggiornamento.");
      setTimeout(() => setErrorMessage(''), 4000);
    }
  };

  const handleInitiatePayment = (member: Member, monthKey: string) => {
    setPaymentTargetMember(member);
    setPaymentTargetMonth(monthKey);
    setPaymentMode('bank_transfer');
    setPaymentNotes('');
    setPaymentCro('');
    setIsPaymentModalOpen(true);
  };

  const handleDirectConfirmBankTransfer = async (member: Member, monthKey: string, croVal?: string, notesVal?: string) => {
    setPaymentInProgress(true);
    setErrorMessage('');
    try {
      const response = await fetch('/api/payment-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberId: member.id,
          monthKey: monthKey,
          notes: notesVal !== undefined ? notesVal.trim() : (paymentNotes.trim() || undefined),
          cro: croVal !== undefined ? croVal.trim() : (paymentCro.trim() || undefined)
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Errore durante l\'invio della notifica.');
      }

      const data = await response.json();
      if (data.paymentRequest) {
        setPaymentRequests(prev => {
          const filtered = prev.filter(pr => pr.id !== data.paymentRequest.id);
          return [data.paymentRequest, ...filtered];
        });
      }

      const memberQuota = member.quotaAmount !== undefined ? member.quotaAmount : quotaAmount;
      setSuccessMessage(`✅ Notifica bonifico di €${memberQuota} inviata con successo all'amministratore! L'admin verificherà l'accredito contabile per lo sblocco.`);
      setTimeout(() => setSuccessMessage(''), 8000);
      setIsPaymentModalOpen(false);
      setIsUtilityPaymentModalOpen(false);
      setHasDismissedPaymentNotice(true);
      await fetchData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Errore durante l\'invio della notifica.');
      setTimeout(() => setErrorMessage(''), 5000);
    } finally {
      setPaymentInProgress(false);
    }
  };

  const handleProcessPayment = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!paymentTargetMember || !paymentTargetMonth) return;

    setPaymentInProgress(true);
    setErrorMessage('');
    try {
      // Send payment confirmation request to admin for manual check before unlocking
      const response = await fetch('/api/payment-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          memberId: paymentTargetMember.id,
          monthKey: paymentTargetMonth,
          notes: paymentNotes.trim() || undefined,
          cro: paymentCro.trim() || undefined
        })
      });

      if (!response.ok) {
        const errData = await response.json().catch(() => ({}));
        throw new Error(errData.error || 'Errore durante l\'invio della notifica.');
      }

      const data = await response.json();
      if (data.paymentRequest) {
        setPaymentRequests(prev => {
          const filtered = prev.filter(pr => pr.id !== data.paymentRequest.id);
          return [data.paymentRequest, ...filtered];
        });
      }

      const memberQuota = paymentTargetMember.quotaAmount !== undefined ? paymentTargetMember.quotaAmount : quotaAmount;
      setSuccessMessage(`✅ Notifica bonifico di €${memberQuota} per ${paymentTargetMonth} inviata all'amministratore! L'admin verificherà l'accredito contabile.`);
      setTimeout(() => setSuccessMessage(''), 8000);
      setIsPaymentModalOpen(false);
      setIsUtilityPaymentModalOpen(false);
      setHasDismissedPaymentNotice(true);
      await fetchData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Errore durante l\'invio della notifica.');
    } finally {
      setPaymentInProgress(false);
    }
  };

  const handleApprovePaymentRequest = async (reqId: string) => {
    setActionLoading(true);
    try {
      const res = await fetch(`/api/payment-requests/${reqId}/approve`, {
        method: 'POST'
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Errore durante l\'approvazione del bonifico.');
      }
      const data = await res.json();
      if (data.member) {
        setMembers(prev => prev.map(m => m.id === data.member.id ? data.member : m));
      }
      setPaymentRequests(prev => prev.map(pr => pr.id === reqId ? data.paymentRequest : pr));
      setSuccessMessage('Bonifico verificato e approvato! Quota registrata come saldata e profilo sbloccato.');
      setTimeout(() => setSuccessMessage(''), 5000);
      await fetchData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Errore durante l\'approvazione.');
      setTimeout(() => setErrorMessage(''), 4000);
    } finally {
      setActionLoading(false);
    }
  };

  const handleRejectPaymentRequest = async (reqId: string) => {
    const reason = prompt('Motivo del rifiuto o mancato accredito (opzionale):');
    setActionLoading(true);
    try {
      const res = await fetch(`/api/payment-requests/${reqId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason })
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.error || 'Errore durante l\'operazione.');
      }
      const data = await res.json();
      setPaymentRequests(prev => prev.map(pr => pr.id === reqId ? data.paymentRequest : pr));
      setSuccessMessage('Segnalazione aggiornata come non riscontrata.');
      setTimeout(() => setSuccessMessage(''), 4000);
      await fetchData();
    } catch (err: any) {
      setErrorMessage(err.message || 'Errore.');
      setTimeout(() => setErrorMessage(''), 4000);
    } finally {
      setActionLoading(false);
    }
  };

  const handleTogglePayment = async (member: Member, ymKey: string, currentVal: boolean) => {
    const newVal = !currentVal;
    
    // Optimistic update
    setMembers(prev => prev.map(m => {
      if (m.id === member.id) {
        return {
          ...m,
          payments: {
            ...(m.payments || {}),
            [ymKey]: newVal
          }
        };
      }
      return m;
    }));

    setErrorMessage('');
    try {
      const response = await fetch(`/api/members/${member.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          payments: {
            [ymKey]: newVal
          }
        })
      });
      if (!response.ok) {
        let errMsg = 'Errore durante il salvataggio dello stato di pagamento.';
        try {
          const errData = await response.json();
          if (errData && errData.error) {
            errMsg = errData.error;
          }
        } catch (_) {}
        throw new Error(errMsg);
      }
      const updatedMember = await response.json();
      setMembers(prev => prev.map(m => m.id === member.id ? updatedMember : m));
    } catch (err: any) {
      // Revert optimistic update
      setMembers(prev => prev.map(m => {
        if (m.id === member.id) {
          return {
            ...m,
            payments: {
              ...(m.payments || {}),
              [ymKey]: currentVal
            }
          };
        }
        return m;
      }));
      setErrorMessage(err.message || 'Errore durante l\'aggiornamento.');
    }
  };

  const handleDeleteMember = async (id: string, name: string) => {
    if (!window.confirm(`Sei sicuro di voler rimuovere il socio "${name}"?`)) return;
    setActionLoading(true);
    setErrorMessage('');
    try {
      const response = await fetch(`/api/members/${id}`, { method: 'DELETE' });
      if (!response.ok) {
        let errMsg = 'Errore durante la rimozione del socio.';
        try {
          const errData = await response.json();
          if (errData && errData.error) {
            errMsg = errData.error;
          }
        } catch (_) {}
        throw new Error(errMsg);
      }
      setMembers(prev => prev.filter(m => m.id !== id));
      setSuccessMessage(`Socio "${name}" rimosso correttamente.`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Errore.');
    } finally {
      setActionLoading(false);
    }
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setActionLoading(true);
    setErrorMessage('');
    try {
      const response = await fetch('/api/admin/config', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adminPassword: newAdminPasswordInput.trim() || undefined,
          maxFutureWeeks: maxFutureWeeks,
          quotaAmount: Number(newQuotaAmount),
          iban: newIban.trim(),
          ibanHolder: newIbanHolder.trim(),
          paypalUrl: newPaypalUrl.trim(),
          satispayUrl: newSatispayUrl.trim(),
          firstMonthFree: newFirstMonthFree,
          standardVisoDays: standardVisoDays
        })
      });
      if (!response.ok) {
        const errData = await response.json();
        throw new Error(errData.error || 'Errore durante il salvataggio.');
      }
      const data = await response.json();
      if (data.adminPassword) {
        setAdminPassword(data.adminPassword);
        setNewAdminPasswordInput('');
      }
      if (data.quotaAmount !== undefined) {
        setQuotaAmount(data.quotaAmount);
      }
      if (data.firstMonthFree !== undefined) {
        setFirstMonthFree(data.firstMonthFree);
        setNewMemberFirstMonthFree(data.firstMonthFree);
      }
      if (data.iban !== undefined) {
        setIban(data.iban);
      }
      if (data.ibanHolder !== undefined) {
        setIbanHolder(data.ibanHolder);
      }
      if (data.paypalUrl !== undefined) {
        setPaypalUrl(data.paypalUrl);
      }
      if (data.satispayUrl !== undefined) {
        setSatispayUrl(data.satispayUrl);
      }
      setSuccessMessage('Impostazioni, quote e sblocco settimane salvate correttamente.');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Errore.');
    } finally {
      setActionLoading(false);
    }
  };

  // Add a new coach
  const handleAddCoach = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCoachName.trim()) return;

    setActionLoading(true);
    setErrorMessage('');
    try {
      const response = await fetch('/api/coaches', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newCoachName.trim(),
          color: newCoachColor
        })
      });

      if (!response.ok) {
        let errMsg = 'Errore durante la creazione del coach.';
        try {
          const errData = await response.json();
          if (errData && errData.error) {
            errMsg = errData.error;
          }
        } catch (_) {}
        throw new Error(errMsg);
      }

      const added = await response.json();
      await fetchData();
      setNewCoachName('');
      setSuccessMessage(`Coach "${added.name}" aggiunto con successo!`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(getFriendlyError(err, 'Impossibile aggiungere il coach. Se stai usando Safari o l\'anteprima in iframe, aprilo in una nuova scheda.'));
    } finally {
      setActionLoading(false);
    }
  };

  // Delete a coach
  const handleDeleteCoach = async (coachId: string, name: string) => {
    if (!window.confirm(`Sei sicuro di voler rimuovere il coach "${name}"? Verranno eliminate anche tutte le sue prenotazioni attive.`)) {
      return;
    }

    setActionLoading(true);
    setErrorMessage('');
    try {
      const response = await fetch(`/api/coaches/${coachId}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        let errMsg = 'Errore durante la rimozione del coach.';
        try {
          const errData = await response.json();
          if (errData && errData.error) {
            errMsg = errData.error;
          }
        } catch (_) {}
        throw new Error(errMsg);
      }

      if (currentCoachId === coachId) {
        setCurrentCoachId('');
      }

      await fetchData();
      setSuccessMessage(`Coach "${name}" rimosso dal sistema.`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Impossibile rimuovere il coach.');
    } finally {
      setActionLoading(false);
    }
  };

  // Helper to format WhatsApp links correctly
  const getWhatsAppLink = (phone: string, title: string, message: string) => {
    if (!phone) return '';
    let cleaned = String(phone).replace(/\D/g, '');
    if (cleaned.length === 10 && cleaned.startsWith('3')) {
      cleaned = '39' + cleaned;
    }
    const fullText = `📢 *${title}*\n\n${message}`;
    return `https://wa.me/${cleaned}?text=${encodeURIComponent(fullText)}`;
  };

  const getWhatsAppGroupLink = (title: string, message: string) => {
    const fullText = `📢 *${title}*\n\n${message}`;
    return `https://api.whatsapp.com/send?text=${encodeURIComponent(fullText)}`;
  };

  // Send a new notification
  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newNotificationTitle.trim() || !newNotificationMessage.trim()) {
      alert('Titolo e messaggio sono obbligatori.');
      return;
    }

    setIsSendingNotification(true);
    setErrorMessage('');
    try {
      const sender = isAdminMode 
        ? { id: 'admin', name: 'Amministratore' } 
        : (coaches.find(c => c.id === currentCoachId) || { id: currentCoachId || 'coach', name: 'Coach' });

      const response = await fetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: newNotificationTitle.trim(),
          message: newNotificationMessage.trim(),
          senderName: sender.name,
          senderId: sender.id,
          recipientId: newNotificationRecipientId
        })
      });

      if (!response.ok) {
        throw new Error('Errore durante l\'invio della notifica.');
      }

      const createdNotif = await response.json();
      await fetchData();
      setNewNotificationTitle('');
      setNewNotificationMessage('');
      setNewNotificationRecipientId('all');
      setSuccessMessage('Notifica inviata con successo!');
      // Store the recently created notification to prompt for WhatsApp forwarding
      setJustSentNotification(createdNotif);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Impossibile inviare la notifica.');
    } finally {
      setIsSendingNotification(false);
    }
  };

  // Utilities Handlers
  const handleUtilityFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 800 * 1024) {
      alert('Attenzione: Il caricamento diretto è limitato a file minori di 800KB per ottimizzare lo spazio cloud. Per documenti pesanti o PDF completi, ti consigliamo vivamente di caricarli su Google Drive o Dropbox e incollare il Link qui!');
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setNewUtilityUrl(reader.result);
        setNewUtilityFileName(file.name);
      }
    };
    reader.onerror = () => {
      alert('Errore durante la lettura del file.');
    };
    reader.readAsDataURL(file);
  };

  const handleAddUtility = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAdminMode) {
      alert("Solo l'amministratore può inserire o modificare elementi.");
      return;
    }
    if (!newUtilityTitle.trim()) {
      alert('Il titolo è obbligatorio.');
      return;
    }
    if (!selectedUtilityCategory) {
      alert('La categoria è obbligatoria.');
      return;
    }

    let finalUrl = newUtilityUrl.trim();

    if (newUtilityType === 'file') {
      if (!finalUrl) {
        alert('Carica prima un file o una foto.');
        return;
      }
    } else {
      if (!finalUrl) {
        alert('Inserisci un link URL valido.');
        return;
      }
    }

    setIsSavingUtility(true);
    try {
      const response = await fetch('/api/utilities', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: selectedUtilityCategory,
          title: newUtilityTitle.trim(),
          type: newUtilityType,
          url: finalUrl,
          fileName: newUtilityType === 'file' ? newUtilityFileName : undefined
        })
      });

      if (!response.ok) {
        throw new Error('Impossibile salvare l\'elemento.');
      }

      await fetchData();
      setNewUtilityTitle('');
      setNewUtilityType('link');
      setNewUtilityUrl('');
      setNewUtilityFileName('');
      setIsAddUtilityModalOpen(false);
      setSuccessMessage('Utility aggiunta con successo!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Errore durante il salvataggio.');
    } finally {
      setIsSavingUtility(false);
    }
  };

  const handleDeleteUtility = async (id: string) => {
    if (!isAdminMode) {
      alert("Solo l'amministratore può eliminare elementi.");
      return;
    }
    if (!confirm('Sei sicuro di voler eliminare questo elemento?')) return;
    try {
      const response = await fetch(`/api/utilities/${id}`, {
        method: 'DELETE'
      });
      if (!response.ok) {
        throw new Error('Errore durante l\'eliminazione.');
      }
      await fetchData();
      setSuccessMessage('Elemento rimosso con successo!');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Errore durante l\'eliminazione.');
    }
  };

  // Mark notification as read
  const handleMarkAsRead = async (notificationId: string) => {
    if (!currentCoachId) return;
    try {
      const response = await fetch(`/api/notifications/${notificationId}/read`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ coachId: currentCoachId })
      });
      if (response.ok) {
        setNotifications(prev => prev.map(n => {
          if (n.id === notificationId) {
            const readBy = n.readBy || [];
            if (!readBy.includes(currentCoachId)) {
              return { ...n, readBy: [...readBy, currentCoachId] };
            }
          }
          return n;
        }));
      }
    } catch (err) {
      console.error('Error marking notification as read:', err);
    }
  };

  // Delete a notification
  const handleDeleteNotification = async (notificationId: string) => {
    if (!window.confirm('Sei sicuro di voler eliminare questa notifica?')) return;
    try {
      const response = await fetch(`/api/notifications/${notificationId}`, {
        method: 'DELETE'
      });
      if (!response.ok) {
        throw new Error('Errore durante l\'eliminazione della notifica.');
      }
      await fetchData();
      setSuccessMessage('Notifica eliminata con successo.');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (err: any) {
      setErrorMessage(err.message || 'Impossibile eliminare la notifica.');
    }
  };

  // Coach style lookup mapper
  const getCoachColorClasses = (color: string) => {
    const map: { [key: string]: { bg: string, text: string, border: string, ring: string, solid: string, lightText: string, hover: string } } = {
      emerald: { 
        bg: 'bg-emerald-50', 
        text: 'text-emerald-700', 
        border: 'border-emerald-200', 
        ring: 'ring-emerald-500/10', 
        solid: 'bg-emerald-600',
        lightText: 'text-emerald-600',
        hover: 'hover:bg-emerald-100'
      },
      purple: { 
        bg: 'bg-purple-50', 
        text: 'text-purple-700', 
        border: 'border-purple-200', 
        ring: 'ring-purple-500/10', 
        solid: 'bg-purple-600',
        lightText: 'text-purple-600',
        hover: 'hover:bg-purple-100'
      },
      amber: { 
        bg: 'bg-amber-50', 
        text: 'text-amber-700', 
        border: 'border-amber-200', 
        ring: 'ring-amber-500/10', 
        solid: 'bg-amber-600',
        lightText: 'text-amber-600',
        hover: 'hover:bg-amber-100'
      },
      blue: { 
        bg: 'bg-blue-50', 
        text: 'text-blue-700', 
        border: 'border-blue-200', 
        ring: 'ring-blue-500/10', 
        solid: 'bg-blue-600',
        lightText: 'text-blue-600',
        hover: 'hover:bg-blue-100'
      },
      indigo: { 
        bg: 'bg-indigo-50', 
        text: 'text-indigo-700', 
        border: 'border-indigo-200', 
        ring: 'ring-indigo-500/10', 
        solid: 'bg-indigo-600',
        lightText: 'text-indigo-600',
        hover: 'hover:bg-indigo-100'
      },
      pink: { 
        bg: 'bg-pink-50', 
        text: 'text-pink-700', 
        border: 'border-pink-200', 
        ring: 'ring-pink-500/10', 
        solid: 'bg-pink-600',
        lightText: 'text-pink-600',
        hover: 'hover:bg-pink-100'
      },
      rose: { 
        bg: 'bg-rose-50', 
        text: 'text-rose-700', 
        border: 'border-rose-200', 
        ring: 'ring-rose-500/10', 
        solid: 'bg-rose-600',
        lightText: 'text-rose-600',
        hover: 'hover:bg-rose-100'
      },
      cyan: { 
        bg: 'bg-cyan-50', 
        text: 'text-cyan-700', 
        border: 'border-cyan-200', 
        ring: 'ring-cyan-500/10', 
        solid: 'bg-cyan-600',
        lightText: 'text-cyan-600',
        hover: 'hover:bg-cyan-100'
      },
    };
    // Force all coaches to have the same visual color (emerald)
    return map['emerald'];
  };

  const getMonthlyAccumulatedEarnings = (coachId: string, targetDateStr: string) => {
    if (!targetDateStr) return 0;
    const yearMonth = targetDateStr.substring(0, 7); // "YYYY-MM"
    return earnings
      .filter(e => e.coachId === coachId && e.date.startsWith(yearMonth))
      .reduce((sum, e) => sum + e.amount, 0);
  };

  const getDailyEarnings = (coachId: string, dateStr: string) => {
    return earnings
      .filter(e => e.coachId === coachId && e.date === dateStr)
      .reduce((sum, e) => sum + e.amount, 0);
  };

  const renderEarningsTracker = (isAdminView: boolean = false) => {
    const activeCoach = coaches.find(c => c.id === currentCoachId);
    const activeCoachName = activeCoach ? activeCoach.name : 'Operatore';
    const activeCoachStyles = activeCoach 
      ? getCoachColorClasses(activeCoach.color) 
      : { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200', ring: 'ring-emerald-500/10', solid: 'bg-emerald-600', lightText: 'text-emerald-600', hover: 'hover:bg-emerald-100' };

    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const todayStr = `${year}-${month}-${String(today.getDate()).padStart(2, '0')}`;
    const currentMonthStr = todayStr.substring(0, 7); // "YYYY-MM"

    const currentMonthCheque = activeCoach
      ? cheques
          .filter(c => c.coachId === activeCoach.id && c.yearMonth === currentMonthStr)
          .reduce((sum, c) => sum + c.amount, 0)
      : 0;

    const accumulatedMonthTotal = activeCoach 
      ? getMonthlyAccumulatedEarnings(activeCoach.id, todayStr) + currentMonthCheque
      : 0;

    const accumulatedSkinMonthTotal = activeCoach
      ? earnings
          .filter(e => e.coachId === activeCoach.id && e.date.startsWith(currentMonthStr) && e.type === 'skin')
          .reduce((sum, e) => sum + e.amount, 0)
      : 0;

    const accumulatedCorpoMonthTotal = activeCoach
      ? earnings
          .filter(e => e.coachId === activeCoach.id && e.date.startsWith(currentMonthStr) && e.type === 'corpo')
          .reduce((sum, e) => sum + e.amount, 0)
      : 0;

    // Annual Earnings calculation for active coach
    const activeCoachId = activeCoach?.id;
    const currentYearStr = selectedYear.toString();

    const annualEarningsSum = activeCoachId
      ? earnings
          .filter(e => e.coachId === activeCoachId && e.date.startsWith(currentYearStr))
          .reduce((sum, e) => sum + e.amount, 0)
      : 0;

    const annualChequesSum = activeCoachId
      ? cheques
          .filter(c => c.coachId === activeCoachId && c.yearMonth.startsWith(currentYearStr))
          .reduce((sum, c) => sum + c.amount, 0)
      : 0;

    const accumulatedYearTotal = annualEarningsSum + annualChequesSum;

    const coachLogs = earnings
      .filter(e => e.coachId === currentCoachId)
      .sort((a, b) => b.date.localeCompare(a.date));

    const adminSummary = coaches.map(c => {
      const yearMonth = todayStr.substring(0, 7);
      const coachMonthlyEarnings = getMonthlyAccumulatedEarnings(c.id, todayStr);
      const coachMonthlyCheque = cheques
        .filter(ch => ch.coachId === c.id && ch.yearMonth === yearMonth)
        .reduce((sum, ch) => sum + ch.amount, 0);
      const coachMonthly = coachMonthlyEarnings + coachMonthlyCheque;

      const coachMonthlySkin = earnings
        .filter(e => e.coachId === c.id && e.date.startsWith(yearMonth) && e.type === 'skin')
        .reduce((sum, e) => sum + e.amount, 0);
      const coachMonthlyCorpo = earnings
        .filter(e => e.coachId === c.id && e.date.startsWith(yearMonth) && e.type === 'corpo')
        .reduce((sum, e) => sum + e.amount, 0);

      const coachToday = getDailyEarnings(c.id, todayStr);
      const coachTodaySkin = earnings
        .filter(e => e.coachId === c.id && e.date === todayStr && e.type === 'skin')
        .reduce((sum, e) => sum + e.amount, 0);
      const coachTodayCorpo = earnings
        .filter(e => e.coachId === c.id && e.date === todayStr && e.type === 'corpo')
        .reduce((sum, e) => sum + e.amount, 0);

      const styles = getCoachColorClasses(c.color);
      return {
        ...c,
        monthlyTotal: coachMonthly,
        monthlyCheque: coachMonthlyCheque,
        monthlySkin: coachMonthlySkin,
        monthlyCorpo: coachMonthlyCorpo,
        todayTotal: coachToday,
        todaySkin: coachTodaySkin,
        todayCorpo: coachTodayCorpo,
        styles
      };
    });

    const totalClubEarningsThisMonth = adminSummary.reduce((sum, c) => sum + c.monthlyTotal, 0);

    return (
      <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
        {/* Accordion Trigger Header */}
        <button
          onClick={() => setIsEarningPanelOpen(!isEarningPanelOpen)}
          className="w-full flex items-center justify-between text-left focus:outline-none cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center text-emerald-600">
              <span className="text-xl">💰</span>
            </div>
            <div>
              <h4 className="font-display font-extrabold text-base text-slate-900">
                Gestione Guadagni Giornalieri
              </h4>
              <p className="text-xs text-slate-500 font-medium mt-0.5 animate-pulse">
                {activeCoach 
                  ? `Inserisci e traccia i tuoi compensi. Totale: €${accumulatedMonthTotal} (Skin: €${accumulatedSkinMonthTotal} | Corpo: €${accumulatedCorpoMonthTotal})`
                  : "Seleziona un profilo operatore per tracciare i guadagni."
                }
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {activeCoach && (
              <span className="hidden sm:inline-block bg-emerald-50 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full border border-emerald-100">
                Mese: €{accumulatedMonthTotal}
              </span>
            )}
            <span className="text-slate-400 font-bold transition-transform duration-200 text-xs bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 hover:bg-slate-100">
              {isEarningPanelOpen ? '▲ Chiudi' : '▼ Apri'}
            </span>
          </div>
        </button>

        {/* Accordion Content */}
        {isEarningPanelOpen && (
          <div className="pt-4 border-t border-slate-100 space-y-6 animate-slide-down">
            {!currentCoachId ? (
              <div className="p-4 bg-amber-50 border border-amber-100 rounded-2xl text-center text-xs text-amber-800 font-medium">
                ⚠️ Per favore, seleziona prima il tuo profilo operatore in alto a destra per registrare i guadagni di oggi.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6">
                
                {/* Left Column: Form & Personal Stats */}
                <div className="md:col-span-5 space-y-5">
                  <div className={`p-4 rounded-2xl border ${activeCoachStyles.bg} ${activeCoachStyles.border} space-y-3`}>
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block">INSERISCI GUADAGNO</span>
                      <span className={`text-[10px] font-black px-2 py-0.5 rounded border ${activeCoachStyles.solid} text-white`}>
                        {activeCoachName}
                      </span>
                    </div>

                    <form onSubmit={handleSaveEarning} className="space-y-3">
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Giorno</label>
                          <input
                            type="date"
                            value={earningInputDate}
                            onChange={(e) => setEarningInputDate(e.target.value)}
                            className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:ring-1 focus:ring-emerald-500 font-semibold text-slate-700"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Compenso (€)</label>
                          <input
                            type="number"
                            placeholder="es. 45"
                            value={earningInputAmount}
                            onChange={(e) => setEarningInputAmount(e.target.value)}
                            className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2.5 py-1.5 outline-none focus:ring-1 focus:ring-emerald-500 font-bold text-slate-800"
                            min="0"
                            step="0.01"
                            required
                          />
                        </div>
                      </div>

                      {/* Choice between Skin and Valutazione Corporea */}
                      <div>
                        <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1">Tipo Guadagno</label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setEarningInputType('skin')}
                            className={`px-2 py-1.5 rounded-lg text-[11px] font-bold transition-all border cursor-pointer ${
                              earningInputType === 'skin'
                                ? 'bg-emerald-600 text-white border-emerald-600 shadow-3xs'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            🧴 Viso / Skin
                          </button>
                          <button
                            type="button"
                            onClick={() => setEarningInputType('corpo')}
                            className={`px-2 py-1.5 rounded-lg text-[11px] font-bold transition-all border cursor-pointer ${
                              earningInputType === 'corpo'
                                ? 'bg-emerald-600 text-white border-emerald-600 shadow-3xs'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                            }`}
                          >
                            📊 Val. Corporea
                          </button>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={isSavingEarning}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs py-2 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        {isSavingEarning ? (
                          <>
                            <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                            <span>Salvataggio...</span>
                          </>
                        ) : (
                          <>
                            <span>📥</span> Registra Guadagno
                          </>
                        )}
                      </button>
                    </form>
                  </div>

                  {/* Personal accumulated stats box with split breakdown */}
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex flex-col gap-3">
                    <div className="flex justify-between items-center">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Accumulato nel mese</span>
                        <span className="font-display font-extrabold text-2xl text-slate-900 block mt-0.5">
                          € {accumulatedMonthTotal.toFixed(2)}
                        </span>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600 font-bold text-lg">
                        €
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-1.5 pt-2.5 border-t border-slate-200/60 text-[9px] font-medium text-slate-500">
                      <div className="bg-white p-1.5 rounded-lg border border-slate-100 flex flex-col justify-between">
                        <span className="text-purple-600 block font-bold mb-0.5 leading-tight">🧴 Viso/Skin</span>
                        <strong className="text-slate-800 text-xs font-black">€ {accumulatedSkinMonthTotal.toFixed(2)}</strong>
                      </div>
                      <div className="bg-white p-1.5 rounded-lg border border-slate-100 flex flex-col justify-between">
                        <span className="text-blue-600 block font-bold mb-0.5 leading-tight">📊 Corporea</span>
                        <strong className="text-slate-800 text-xs font-black">€ {accumulatedCorpoMonthTotal.toFixed(2)}</strong>
                      </div>
                      <div className="bg-white p-1.5 rounded-lg border border-slate-100 flex flex-col justify-between">
                        <span className="text-emerald-600 block font-bold mb-0.5 leading-tight">✉️ Assegno</span>
                        <strong className="text-slate-800 text-xs font-black">€ {currentMonthCheque.toFixed(2)}</strong>
                      </div>
                    </div>
                    <span className="text-[9px] text-slate-400 font-medium block">Filtro: {today.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })}</span>
                  </div>

                  {/* Annual accumulated stats box */}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedYear(new Date().getFullYear());
                      setIsAnnualBreakdownOpen(true);
                    }}
                    className="w-full text-left bg-gradient-to-br from-emerald-50 to-teal-50/30 border border-emerald-200 hover:border-emerald-300 rounded-2xl p-4 flex flex-col gap-2 transition-all cursor-pointer shadow-3xs group"
                  >
                    <div className="flex justify-between items-center w-full">
                      <div>
                        <span className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider block">Guadagno Annuale ({selectedYear})</span>
                        <span className="font-display font-extrabold text-2xl text-slate-900 block mt-0.5 group-hover:text-emerald-700 transition-colors">
                          € {accumulatedYearTotal.toFixed(2)}
                        </span>
                      </div>
                      <div className="w-10 h-10 rounded-xl bg-emerald-100 group-hover:bg-emerald-200/80 transition-all flex items-center justify-center text-emerald-600 font-bold text-lg">
                        📅
                      </div>
                    </div>
                    <div className="text-[9.5px] text-emerald-700 font-bold flex items-center gap-1">
                      <span>🔍 Clicca per vedere il dettaglio mensile</span>
                      <span className="animate-bounce">→</span>
                    </div>
                  </button>
                </div>

                {/* Right Column: Historical logs or Admin review */}
                <div className="md:col-span-7 space-y-4">
                  
                  {/* Switchable views: History of the active coach OR Admin view of all coaches */}
                  <div className="flex border-b border-slate-100 pb-2 justify-between items-center">
                    <span className="text-xs font-bold text-slate-700 uppercase">
                      {isAdminView ? '📈 Riepilogo di Tutti i Coach (Admin)' : '🕒 La tua cronologia di inserimento'}
                    </span>
                  </div>

                  {!isAdminView ? (
                    /* Active coach logs list */
                    <div className="space-y-2 max-h-52 overflow-y-auto pr-1">
                      {coachLogs.length === 0 ? (
                        <p className="text-xs text-slate-400 italic text-center py-6 bg-slate-50 rounded-xl border border-dashed border-slate-200/50">
                          Nessun guadagno registrato finora.
                        </p>
                      ) : (
                        coachLogs.map((log) => (
                          <div key={log.id} className="bg-white border border-slate-150 rounded-xl p-3 flex items-center justify-between shadow-3xs hover:bg-slate-50/50 transition-colors animate-fade-in">
                            <div className="flex items-center gap-3">
                              <span className="bg-slate-100 text-slate-600 text-[10px] font-bold px-2 py-1 rounded-lg font-mono">
                                {formatItalianDate(log.date)}
                              </span>
                              <div className="flex flex-col">
                                <span className="text-xs font-bold text-slate-800">Compenso registrato</span>
                                <span className={`text-[10px] font-bold mt-0.5 ${
                                  log.type === 'corpo' ? 'text-blue-600' : 'text-purple-600'
                                }`}>
                                  {log.type === 'corpo' ? '📊 Valutazione Corporea' : '🧴 Viso / Skin'}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-3">
                              <span className="font-mono font-black text-xs text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg border border-emerald-100">
                                + €{log.amount.toFixed(2)}
                              </span>
                              <button
                                onClick={() => handleDeleteEarning(log.id)}
                                className="text-slate-300 hover:text-red-600 p-1.5 rounded-lg hover:bg-red-50 transition-all cursor-pointer"
                                title="Elimina"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  ) : (
                    /* Admin list: All coaches performance of the month */
                    <div className="space-y-3">
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center">
                          <span className="text-[9px] font-bold text-slate-400 uppercase block">Totale Club Compensi</span>
                          <strong className="text-lg font-black text-slate-900 block mt-0.5">€ {totalClubEarningsThisMonth.toFixed(2)}</strong>
                        </div>
                        <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 text-center">
                          <span className="text-[9px] font-bold text-slate-400 uppercase block">Compensi di Oggi</span>
                          <strong className="text-lg font-black text-emerald-600 block mt-0.5">
                            € {adminSummary.reduce((sum, c) => sum + c.todayTotal, 0).toFixed(2)}
                          </strong>
                        </div>
                      </div>

                      <div className="border border-slate-100 rounded-2xl overflow-hidden bg-white">
                        <table className="w-full text-left border-collapse text-xs">
                          <thead>
                            <tr className="bg-slate-50/80 text-slate-500 font-bold border-b border-slate-100">
                              <th className="p-3">COACH</th>
                              <th className="p-3 text-center">OGGI (SPLIT)</th>
                              <th className="p-3 text-right pr-4 font-black">MENSILE ACCUMULATO (SPLIT)</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-50">
                            {adminSummary.map(c => (
                              <tr key={c.id} className="hover:bg-slate-50/50 transition-all">
                                <td className="p-3 flex items-center gap-2 font-bold text-slate-800">
                                  <span className={`w-2.5 h-2.5 rounded-full ${c.styles.solid}`} />
                                  {c.name}
                                </td>
                                <td className="p-3 text-center font-mono font-bold text-slate-500">
                                  {c.todayTotal > 0 ? (
                                    <div className="flex flex-col items-center">
                                      <span className="font-extrabold text-slate-800">€ {c.todayTotal.toFixed(2)}</span>
                                      <span className="text-[9px] text-slate-400 mt-0.5 font-sans">
                                        (🧴 €{c.todaySkin.toFixed(0)} | 📊 €{c.todayCorpo.toFixed(0)})
                                      </span>
                                    </div>
                                  ) : '—'}
                                </td>
                                <td className="p-3 text-right font-mono pr-4">
                                  <div className="flex flex-col items-end">
                                    <span className="font-black text-emerald-600 text-xs">€ {c.monthlyTotal.toFixed(2)}</span>
                                    <span className="text-[9px] text-slate-400 mt-0.5 font-sans">
                                      (🧴 €{c.monthlySkin.toFixed(0)} | 📊 €{c.monthlyCorpo.toFixed(0)})
                                    </span>
                                  </div>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                </div>

              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  const colorsList = ['emerald', 'purple', 'amber', 'blue', 'indigo', 'pink', 'rose', 'cyan'];

  // Helper to render Italian Day names
  const getMemberRegistrationMonth = (m: Member): string => {
    if (m.registrationMonth) {
      return m.registrationMonth;
    }
    const keys = Object.keys(m.payments || {});
    if (keys.length > 0) {
      const sortedKeys = [...keys].sort();
      return sortedKeys[0];
    }
    const today = new Date();
    return `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}`;
  };

  const getRecentMonths = () => {
    const today = new Date();
    const currentYear = today.getFullYear();
    const currentMonthIdx = today.getMonth(); // 0-11
    
    const months = [];
    const itMonths = ["Gen", "Feb", "Mar", "Apr", "Mag", "Giu", "Lug", "Ago", "Set", "Ott", "Nov", "Dic"];
    
    for (let i = -2; i <= 1; i++) {
      const d = new Date(currentYear, currentMonthIdx + i, 15);
      const y = d.getFullYear();
      const mIdx = d.getMonth();
      const ymKey = `${y}-${(mIdx + 1) < 10 ? '0' + (mIdx + 1) : (mIdx + 1)}`;
      const label = `${itMonths[mIdx]} ${y}`;
      months.push({ ymKey, label });
    }
    return months;
  };

  const checkCoachPaymentStatus = (coachId: string | undefined) => {
    if (!coachId) return null;
    const m = members.find(mem => mem.coachId === coachId);
    if (!m) return null;

    const today = new Date();
    const currentYear = today.getFullYear();

    // Check next month down to previous 3 months (oldest first to ensure correct precedence of blocks)
    for (let offset = 3; offset >= -1; offset--) {
      const checkDate = new Date(currentYear, today.getMonth() - offset, 15);
      const y = checkDate.getFullYear();
      const mNum = checkDate.getMonth() + 1;
      const ymKey = `${y}-${mNum < 10 ? '0' + mNum : mNum}`;

      const regMonth = getMemberRegistrationMonth(m);
      if (ymKey < regMonth) {
        continue;
      }
      if (ymKey === regMonth && m.firstMonthFree !== false) {
        continue;
      }

      const isPaid = m.payments && m.payments[ymKey] !== false;

      if (!isPaid) {
        let isDeadlinePassed = false;
        let isReminderZone = false;

        if (today.getFullYear() > y) {
          isDeadlinePassed = true;
        } else if (today.getFullYear() === y) {
          if (today.getMonth() + 1 > mNum) {
            isDeadlinePassed = true;
          } else if (today.getMonth() + 1 === mNum) {
            // Mese corrente della quota: scadenza il 5 del mese
            if (today.getDate() > 5) {
              isDeadlinePassed = true;
            } else {
              // Dall'1 al 5 del mese: periodo di tolleranza con promemoria (NON bloccato)
              isReminderZone = true;
            }
          } else if (today.getMonth() + 1 === mNum - 1) {
            // Mese precedente: promemoria dal giorno 25
            if (today.getDate() >= 25) {
              isReminderZone = true;
            }
          }
        } else if (today.getFullYear() === y - 1 && mNum === 1 && today.getMonth() + 1 === 12) {
          // Dicembre per Gennaio dell'anno successivo
          if (today.getDate() >= 25) {
            isReminderZone = true;
          }
        }

        const itMonths = ["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno", "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"];
        const monthLabel = `${itMonths[mNum - 1]} ${y}`;

        const pendingReq = paymentRequests.find(pr => pr.memberId === m.id && pr.monthKey === ymKey && pr.status === 'pending');

        if (isDeadlinePassed) {
          return { status: 'blocked' as const, isPendingVerification: !!pendingReq, pendingReq, monthLabel, member: m, ymKey };
        } else if (isReminderZone) {
          return { status: 'reminder' as const, isPendingVerification: !!pendingReq, pendingReq, monthLabel, member: m, ymKey };
        }
      }
    }

    return null;
  };

  // Helper to ensure guests booked together stay strictly adjacent in the list
  const getOrderedBookingsWithPairs = (list: ComputedBooking[]): ComputedBooking[] => {
    if (!list || list.length <= 1) return list || [];

    const norm = (s?: string) => (s || '').trim().toLowerCase();
    const extractInsieme = (notes?: string) => {
      if (!notes) return '';
      const match = notes.match(/insieme a:\s*([^)]+)/i);
      return match ? match[1].trim().toLowerCase() : '';
    };

    const parties: ComputedBooking[][] = [];
    const visited = new Set<string>();

    for (const b of list) {
      if (visited.has(b.id)) continue;
      visited.add(b.id);

      if (b.groupId) {
        const companions = list.filter(other => other.id !== b.id && other.groupId === b.groupId && !visited.has(other.id));
        companions.forEach(c => visited.add(c.id));
        const party = [b, ...companions].sort((x, y) => (x.timestamp || 0) - (y.timestamp || 0));
        parties.push(party);
      } else if (b.pairGuestName) {
        const normPair = norm(b.pairGuestName);
        const companion = list.find(other => other.id !== b.id && !visited.has(other.id) && (
          norm(other.guestName) === normPair ||
          (other.pairGuestName && norm(other.pairGuestName) === norm(b.guestName))
        ));
        if (companion) {
          visited.add(companion.id);
          const party = [b, companion].sort((x, y) => (x.timestamp || 0) - (y.timestamp || 0));
          parties.push(party);
        } else {
          parties.push([b]);
        }
      } else {
        const bInsieme = extractInsieme(b.notes);
        if (bInsieme) {
          const companion = list.find(other => other.id !== b.id && !visited.has(other.id) && other.coachId === b.coachId && (
            norm(other.guestName) === bInsieme ||
            extractInsieme(other.notes) === norm(b.guestName)
          ));
          if (companion) {
            visited.add(companion.id);
            const party = [b, companion].sort((x, y) => (x.timestamp || 0) - (y.timestamp || 0));
            parties.push(party);
            continue;
          }
        }
        parties.push([b]);
      }
    }

    // Preserve order: Tier 1 (priority quota, coachIndex < 4) first, then Tier 2 (overflow), then chronological
    parties.sort((p1, p2) => {
      const p1Tier = p1.some(x => (x.coachIndex || 0) < 4) ? 1 : 2;
      const p2Tier = p2.some(x => (x.coachIndex || 0) < 4) ? 1 : 2;
      if (p1Tier !== p2Tier) return p1Tier - p2Tier;

      const t1 = Math.min(...p1.map(x => x.timestamp || 0));
      const t2 = Math.min(...p2.map(x => x.timestamp || 0));
      return t1 - t2;
    });

    return parties.flat();
  };

  // Group slots by day
  const getGroupedSlots = () => {
    // We only display Trattamento Viso in the main slots calendar grid now
    let filtered = summaries.filter(s => s.treatmentType === 'viso');

    // Filter by visibility restriction
    filtered = filtered.filter(s => {
      // Admin sees everything
      if (isAdminMode) return true;
      
      const allowedCoaches = slotRestrictions[s.slotId];
      if (!allowedCoaches || allowedCoaches.length === 0) {
        // Unrestricted, visible to all
        return true;
      }
      
      // Restricted: only visible if current coach is allowed
      return allowedCoaches.includes(currentCoachId);
    });

    // Sort summaries by date, then by time, then by treatment type
    const sorted = [...filtered].sort((a, b) => {
      if (a.date !== b.date) return a.date.localeCompare(b.date);
      if (a.time !== b.time) return a.time.localeCompare(b.time);
      return a.treatmentType.localeCompare(b.treatmentType);
    });

    const groups: { [date: string]: SlotSummary[] } = {};
    sorted.forEach(s => {
      if (!groups[s.date]) {
        groups[s.date] = [];
      }
      groups[s.date].push(s);
    });

    return groups;
  };

  const groupedSlots = getGroupedSlots();
  const sortedDates = Object.keys(groupedSlots).sort();
  const todayLocalStr = getTodayDateStr();
  // Nascondi le date passate dei trattamenti viso per evitare confusione:
  // Se showPastVisoDates è false, vengono mostrate SOLO le date odierne e future (>= todayLocalStr).
  const pastDatesInWeek = sortedDates.filter(d => d < todayLocalStr);
  const futureOrTodayDates = sortedDates.filter(d => d >= todayLocalStr);
  const hasFutureDates = futureOrTodayDates.length > 0;
  const visoVisibleDates = showPastVisoDates ? sortedDates : futureOrTodayDates;

  useEffect(() => {
    if (visoVisibleDates.length > 0) {
      if (!selectedVisoDate || !visoVisibleDates.includes(selectedVisoDate)) {
        const defaultDate = visoVisibleDates.find(d => d >= todayLocalStr) || visoVisibleDates[0];
        if (defaultDate) {
          setSelectedVisoDate(defaultDate);
        }
      }
    }
  }, [visoVisibleDates, selectedVisoDate, todayLocalStr]);

  // HOM date calculation: always the next upcoming Tuesday relative to current date
  const homDate = getNextTuesday();

  // Shake Party bookings (unlimited positions)
  const shakePartySlotId = shakePartyConfig.date ? `shakeparty_${shakePartyConfig.date}` : '';
  const shakeBookings = useMemo(() => {
    if (!shakePartySlotId) return [];
    return allBookings.filter(b => b.slotId === shakePartySlotId);
  }, [allBookings, shakePartySlotId]);

  // HOM bookings (unlimited positions)
  const homSlotId = `hom_${homDate}`;
  const homBookings = useMemo(() => {
    return allBookings.filter(b => b.slotId === homSlotId);
  }, [allBookings, homSlotId]);

  const weekDates = getWeekDates(selectedMonday);

  // Selected coach object helper
  const activeCoach = coaches.find(c => c.id === currentCoachId);

  // Stats calculation for the current week (sum of Viso summaries + Corpo bookings)
  const totalBookingsCount = summaries.reduce((acc, s) => acc + s.totalBookings, 0) + corpoBookings.length;
  const totalConfirmedCount = summaries.reduce((acc, s) => acc + s.confirmedCount, 0) + corpoBookings.length;
  const totalReserveCount = summaries.reduce((acc, s) => acc + s.reserveCount, 0);

  // Notifications filtering & unread count calculations
  const coachNotifications = notifications.filter(n => {
    if (isAdminMode) return true;
    if (!currentCoachId) return false;
    return n.recipientId === 'all' || n.recipientId === currentCoachId;
  });

  const unreadCount = coachNotifications.filter(n => {
    if (!currentCoachId) return false;
    return !n.readBy || !n.readBy.includes(currentCoachId);
  }).length;

  // Reminders computed strictly for current coach ("ognuno vede solo i suoi")
  const coachRemindersList = useMemo(() => {
    if (!currentCoachId) return [];
    return contacts
      .filter(c => c.coachId === currentCoachId && c.hasReminder && c.reminderDate)
      .map(c => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const target = new Date(c.reminderDate! + 'T00:00:00');
        const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
        const isCompleted = !!c.reminderCompleted;
        const isToday = !isCompleted && diffDays === 0;
        const isOverdue = !isCompleted && diffDays < 0;
        const isUpcoming = !isCompleted && diffDays > 0;
        return {
          contact: c,
          diffDays,
          isCompleted,
          isToday,
          isOverdue,
          isUpcoming,
          statusLabel: isCompleted ? 'Completato' : isToday ? 'Oggi!' : isOverdue ? `Scaduto (${Math.abs(diffDays)} gg fa)` : `Tra ${diffDays} gg`
        };
      })
      .sort((a, b) => {
        // Overdue first, then today, then upcoming, completed last
        if (a.isCompleted !== b.isCompleted) return a.isCompleted ? 1 : -1;
        return a.diffDays - b.diffDays;
      });
  }, [contacts, currentCoachId]);

  const urgentReminders = useMemo(() => {
    return coachRemindersList.filter(r => (r.isToday || r.isOverdue) && !r.isCompleted);
  }, [coachRemindersList]);

  const upcomingReminders = useMemo(() => {
    return coachRemindersList.filter(r => r.isUpcoming && !r.isCompleted);
  }, [coachRemindersList]);

  const completedReminders = useMemo(() => {
    return coachRemindersList.filter(r => r.isCompleted);
  }, [coachRemindersList]);

  // Active coach total bookings this week
  const getCoachWeeklyConfirmedCount = (coachId: string) => {
    let count = 0;
    summaries.forEach(s => {
      s.bookings.forEach(b => {
        if (b.coachId === coachId && b.status === 'confermato') {
          count++;
        }
      });
    });
    return count;
  };

  if (bookingCoachId) {
    return (
      <PublicClientBooking 
        coachId={bookingCoachId} 
        onBackToLogin={() => {
          setBookingCoachId(null);
          const newUrl = window.location.pathname;
          window.history.replaceState({}, document.title, newUrl);
        }} 
      />
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      
      {/* 1. Header Banner */}
      <header className="bg-white border-b border-slate-200 px-3 sm:px-5 lg:px-6 pb-2.5 sm:pb-3 shadow-xs sticky top-0 z-40 safe-area-top">
        <div className="max-w-7xl mx-auto flex flex-col gap-2.5">
          {/* Primary Header Row: Brand (left), Inline Stats on xl+ (center), Active Coach & Controls (right) */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-2.5 md:gap-3 min-w-0">
            
            {/* Logo & Brand */}
            <div className="w-full md:w-auto flex items-center justify-between md:justify-start gap-2.5 sm:gap-3 min-w-0">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <div className="relative w-10 h-10 sm:w-12 sm:h-12 lg:w-14 lg:h-14 flex items-center justify-center bg-white rounded-2xl overflow-hidden border border-slate-200 shadow-sm p-0 shrink-0">
                  <img 
                    src={logoUrl} 
                    alt="The Wellness Hub Logo" 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      // Fallback to text initials icon if image has trouble loading
                      e.currentTarget.style.display = 'none';
                      const fb = document.getElementById('logo-fallback');
                      if (fb) fb.style.display = 'flex';
                    }}
                  />
                  <div 
                    id="logo-fallback" 
                    style={{ display: 'none' }}
                    className="absolute inset-0 bg-emerald-600 text-white font-bold text-base sm:text-lg items-center justify-center"
                  >
                    WH
                  </div>
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-display font-extrabold text-base sm:text-lg lg:text-xl tracking-tight text-slate-900 truncate">
                      The Wellness Hub
                    </span>
                    <span className="hidden lg:inline-flex bg-emerald-50 text-emerald-700 text-[11px] font-bold px-2 py-0.5 rounded-full border border-emerald-200 shrink-0">
                      Gestione Coach
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 truncate">
                    Pianificatore Benessere &amp; Priority Management
                  </p>
                </div>
              </div>
              <div className="md:hidden shrink-0">
                <PWAInstallButton variant="header" />
              </div>
            </div>

            {/* Quick Stats Panel inline ONLY on xl+ desktop screens (>=1280px) so iPad never clips or collides */}
            {(isLoggedIn || isAdminMode) && (
              <div className="hidden xl:flex items-center gap-2 text-xs bg-slate-50 py-1.5 px-2.5 rounded-xl border border-slate-200/80 shrink-0">
                <div className="px-3 border-r border-slate-200 text-center">
                  <span className="block font-bold text-slate-800 text-sm leading-tight">{totalBookingsCount}</span>
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold whitespace-nowrap">Ospiti Totali</span>
                </div>
                <div className="px-3 border-r border-slate-200 text-center">
                  <span className="block font-bold text-emerald-600 text-sm leading-tight">{totalConfirmedCount}</span>
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold whitespace-nowrap">Confermati</span>
                </div>
                <div className="px-3 text-center">
                  <span className="block font-bold text-amber-500 text-sm leading-tight">{totalReserveCount}</span>
                  <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold whitespace-nowrap">In Riserva</span>
                </div>
              </div>
            )}

            {/* Core Profile switcher / Active Coach Selector & Actions */}
            {(isLoggedIn || isAdminMode) && (
              <div className="w-full md:w-auto flex flex-wrap md:flex-nowrap items-center justify-between md:justify-end gap-1.5 bg-slate-100 p-1.5 rounded-xl border border-slate-200 shrink-0">
                {isAdminMode ? (
                  (() => {
                    const activeCoach = coaches.find(c => c.id === currentCoachId);
                    const activeStyles = getCoachColorClasses(activeCoach?.color || 'emerald');
                    return (
                      <div className="relative">
                        <button
                          type="button"
                          id="btn-admin-coach-picker"
                          onClick={() => {
                            setIsUtilityDropdownOpen(false);
                            setShowAdminDropdown(false);
                            setIsAdminCoachPickerOpen(prev => !prev);
                          }}
                          className={`px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-xs whitespace-nowrap ${activeStyles.solid} text-white`}
                          title="Cambia il coach con cui stai operando"
                        >
                          <span className="w-2 h-2 rounded-full bg-white shrink-0" />
                          <span className="max-w-[130px] lg:max-w-[170px] truncate">
                            {activeCoach ? activeCoach.name : 'Seleziona Coach'}
                          </span>
                          <ChevronDown className={`w-3.5 h-3.5 opacity-90 shrink-0 transition-transform ${isAdminCoachPickerOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {isAdminCoachPickerOpen && (
                          <>
                            <div
                              className="fixed inset-0 bg-slate-900/45 md:bg-transparent z-[100]"
                              onClick={() => setIsAdminCoachPickerOpen(false)}
                            />
                            <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 pointer-events-none md:static md:inset-auto md:block md:p-0">
                              <div className="pointer-events-auto w-full max-w-xs md:absolute md:top-auto md:right-0 lg:left-0 lg:right-auto md:mt-2 md:w-64 bg-white rounded-2xl shadow-2xl md:shadow-xl border border-slate-200 z-[110] text-slate-800 max-h-[80dvh] md:max-h-[75vh] flex flex-col overflow-hidden">
                                <div className="shrink-0 flex items-center justify-between px-3.5 py-2.5 border-b border-slate-100 bg-white">
                                  <span className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                                    Stai operando come ({coaches.length})
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setIsAdminCoachPickerOpen(false)}
                                    className="text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 p-1.5 rounded-lg cursor-pointer transition-colors"
                                    aria-label="Chiudi elenco coach"
                                  >
                                    <X className="w-4 h-4" />
                                  </button>
                                </div>
                                <div className="flex-1 overflow-y-auto p-2 space-y-1">
                                  {coaches.map(c => {
                                    const styles = getCoachColorClasses(c.color);
                                    const isActive = c.id === currentCoachId;
                                    const hasPin = !!c.pin;
                                    return (
                                      <button
                                        id={`coach-selector-${c.id}`}
                                        key={c.id}
                                        type="button"
                                        onClick={() => {
                                          handleCoachSelect(c);
                                          setIsAdminCoachPickerOpen(false);
                                        }}
                                        className={`w-full px-3 py-2.5 rounded-xl text-xs font-semibold transition-all flex items-center justify-between gap-2 cursor-pointer ${
                                          isActive
                                            ? `${styles.solid} text-white shadow-xs`
                                            : 'bg-white hover:bg-slate-50 text-slate-700'
                                        }`}
                                        title={hasPin ? 'Richiede un PIN di sicurezza' : 'Accesso libero'}
                                      >
                                        <span className="flex items-center gap-2 min-w-0">
                                          <span className={`w-2 h-2 rounded-full shrink-0 ${isActive ? 'bg-white' : styles.solid}`} />
                                          <span className="truncate">{c.name}</span>
                                        </span>
                                        <span className="flex items-center gap-1 shrink-0">
                                          {hasPin && (
                                            <Lock className={`w-3 h-3 opacity-70 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                                          )}
                                          {isActive && <Check className="w-3.5 h-3.5 text-white" />}
                                        </span>
                                      </button>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          </>
                        )}
                      </div>
                    );
                  })()
                ) : (
                  (() => {
                    const activeCoach = coaches.find(c => c.id === currentCoachId);
                    if (!activeCoach) return null;
                    const styles = getCoachColorClasses(activeCoach.color);
                    return (
                      <div className="flex items-center gap-1.5 min-w-0">
                        <div className={`px-2.5 py-1.5 rounded-lg text-xs font-bold text-white shadow-xs ${styles.solid} flex items-center gap-1.5 whitespace-nowrap min-w-0`}>
                          <span className="w-2 h-2 rounded-full bg-white shrink-0" />
                          <span className="max-w-[130px] lg:max-w-[180px] truncate">{activeCoach.name}</span>
                        </div>
                        <button
                          id="btn-logout"
                          type="button"
                          onClick={() => {
                            localStorage.removeItem('wellness_hub_logged_coach_id');
                            setIsLoggedIn(false);
                            setCurrentCoachId('');
                            setLoginSelectedCoach(null);
                            setSuccessMessage('Arrivederci! Sessione terminata.');
                            setTimeout(() => setSuccessMessage(''), 3000);
                          }}
                          className="px-2.5 py-1.5 text-xs text-slate-600 hover:text-red-600 bg-white hover:bg-red-50 border border-slate-200 rounded-lg font-semibold flex items-center gap-1 transition-all cursor-pointer whitespace-nowrap shrink-0"
                          title="Scollegati ed esci dal tuo profilo"
                        >
                          <Unlock className="w-3.5 h-3.5 shrink-0" />
                          <span>Esci</span>
                        </button>
                      </div>
                    );
                  })()
                )}
                
                {isAdminMode && (
                  <button
                    id="btn-manage-coaches"
                    type="button"
                    onClick={() => setShowCoachMgmt(!showCoachMgmt)}
                    className={`px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 font-semibold text-xs whitespace-nowrap shrink-0 ${
                      showCoachMgmt 
                        ? 'bg-emerald-600 text-white shadow-xs' 
                        : 'hover:bg-slate-200 text-slate-700 bg-white border border-slate-200'
                    }`}
                    title="Gestione Coach & Utenze (Riservato Admin)"
                  >
                    <Users className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden lg:inline">Gestione</span>
                  </button>
                )}

                {/* Personal Reminders Bell Button (strictly for logged in coach) */}
                {isLoggedIn && currentCoachId && (
                  <button
                    id="btn-personal-reminders"
                    type="button"
                    onClick={() => setIsRemindersDrawerOpen(true)}
                    className={`px-2.5 py-1.5 rounded-lg transition-all relative cursor-pointer border flex items-center gap-1.5 text-xs font-bold whitespace-nowrap shrink-0 ${
                      urgentReminders.length > 0
                        ? 'bg-rose-50 hover:bg-rose-100 text-rose-700 border-rose-300 shadow-xs ring-2 ring-rose-300 animate-pulse'
                        : coachRemindersList.filter(r => !r.isCompleted).length > 0
                        ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 border-amber-300 shadow-2xs'
                        : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200 shadow-2xs'
                    }`}
                    title={`I tuoi promemoria personali (${coachRemindersList.filter(r => !r.isCompleted).length} attivi)`}
                  >
                    <Bell className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden xl:inline">Promemoria</span>
                    {urgentReminders.length > 0 ? (
                      <span className="bg-rose-600 text-white text-[9px] font-black px-1.5 py-0.2 rounded-full min-w-4 text-center">
                        {urgentReminders.length}
                      </span>
                    ) : coachRemindersList.filter(r => !r.isCompleted).length > 0 ? (
                      <span className="bg-amber-500 text-white text-[9px] font-black px-1.5 py-0.2 rounded-full min-w-4 text-center">
                        {coachRemindersList.filter(r => !r.isCompleted).length}
                      </span>
                    ) : null}
                  </button>
                )}

                {/* Utility Dropdown (3 lines / hamburger menu) */}
                {(isLoggedIn || isAdminMode) && (
                  <div className="relative shrink-0">
                  <button
                    id="btn-utilities-toggle"
                    type="button"
                    onClick={() => {
                      setIsAdminCoachPickerOpen(false);
                      setShowAdminDropdown(false);
                      setIsUtilityDropdownOpen(prev => !prev);
                    }}
                    className={`p-2 rounded-xl transition-all relative cursor-pointer border ${
                      isUtilityDropdownOpen 
                        ? 'bg-slate-200 text-slate-800 border-slate-300' 
                        : 'bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-800 border-slate-200 shadow-2xs'
                    }`}
                    title="Utility (Locandine, Start Up, Listino)"
                    aria-label="Apri menu utility"
                  >
                    <Menu className="w-4 h-4" />
                  </button>
                  {isUtilityDropdownOpen && (
                    <>
                      {/* Mobile & desktop backdrop to close dropdown on tap outside */}
                      <div 
                        className="fixed inset-0 bg-slate-900/45 md:bg-transparent z-[100]" 
                        onClick={() => setIsUtilityDropdownOpen(false)} 
                      />
                      <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 pointer-events-none md:static md:inset-auto md:block md:p-0">
                        <div className="pointer-events-auto w-full max-w-sm md:absolute md:top-auto md:left-auto md:right-0 md:mt-2 md:w-64 bg-white rounded-2xl shadow-2xl md:shadow-xl border border-slate-200 z-[110] text-slate-800 max-h-[82dvh] md:max-h-[75vh] flex flex-col overflow-hidden">
                          <div className="shrink-0 flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-white">
                            <span className="text-[11px] font-black text-slate-500 uppercase tracking-wider">
                              📁 Utility e Risorse
                            </span>
                            <button
                              type="button"
                              onClick={() => setIsUtilityDropdownOpen(false)}
                              className="text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 p-1.5 rounded-lg cursor-pointer transition-colors"
                              aria-label="Chiudi menu"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                          <div className="flex-1 overflow-y-auto py-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedUtilityCategory('locandine');
                                setIsUtilityDropdownOpen(false);
                              }}
                              className="w-full text-left px-4 py-2.5 md:py-2 text-xs hover:bg-slate-50 flex items-center gap-2.5 font-bold text-slate-700 transition-colors cursor-pointer"
                            >
                              <span className="text-sm">🖼️</span> Locandine
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedUtilityCategory('startup');
                                setIsUtilityDropdownOpen(false);
                              }}
                              className="w-full text-left px-4 py-2.5 md:py-2 text-xs hover:bg-slate-50 flex items-center gap-2.5 font-bold text-slate-700 transition-colors cursor-pointer"
                            >
                              <span className="text-sm">🚀</span> Start Up
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedUtilityCategory('listino');
                                setIsUtilityDropdownOpen(false);
                              }}
                              className="w-full text-left px-4 py-2.5 md:py-2 text-xs hover:bg-slate-50 flex items-center gap-2.5 font-bold text-slate-700 transition-colors cursor-pointer"
                            >
                              <span className="text-sm">💰</span> Listino prezzi aggiornato
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedUtilityCategory('regolamento');
                                setIsUtilityDropdownOpen(false);
                              }}
                              className="w-full text-left px-4 py-2.5 md:py-2 text-xs hover:bg-slate-50 flex items-center gap-2.5 font-bold text-slate-700 transition-colors cursor-pointer"
                            >
                              <span className="text-sm">📄</span> Regolamento del Club
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setIsUtilityPaymentModalOpen(true);
                                setIsUtilityDropdownOpen(false);
                              }}
                              className="w-full text-left px-4 py-2.5 md:py-2 text-xs hover:bg-slate-50 flex items-center gap-2.5 font-bold text-slate-700 transition-colors cursor-pointer"
                            >
                              <span className="text-sm">💳</span> Paga Quota
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                if (!currentCoachId) {
                                  setErrorMessage('Seleziona un profilo operatore prima di accedere al Database Contatti.');
                                  setTimeout(() => setErrorMessage(''), 4000);
                                } else {
                                  setIsContactsDbFullscreen(true);
                                  setMobileContactsTab('list');
                                  setIsContactsDbOpen(true);
                                }
                                setIsUtilityDropdownOpen(false);
                              }}
                              className="w-full text-left px-4 py-2.5 md:py-2 text-xs hover:bg-slate-50 flex items-center gap-2.5 font-bold text-slate-700 transition-colors cursor-pointer"
                            >
                              <span className="text-sm">🗂️</span> Database Contatti
                            </button>
                            <div className="border-t border-slate-100 mt-1 pt-1">
                              <PWAInstallButton
                                variant="menu"
                                onActionComplete={() => setIsUtilityDropdownOpen(false)}
                              />
                            </div>
                            {currentCoachId && (
                              <button
                                type="button"
                                onClick={() => {
                                  setIsRemindersDrawerOpen(true);
                                  setIsUtilityDropdownOpen(false);
                                }}
                                className="w-full text-left px-4 py-2.5 md:py-2 text-xs hover:bg-slate-50 flex items-center justify-between font-bold text-slate-700 transition-colors cursor-pointer"
                              >
                                <span className="flex items-center gap-2.5">
                                  <span className="text-sm">🔔</span> Promemoria Personali
                                </span>
                                {urgentReminders.length > 0 ? (
                                  <span className="bg-rose-100 text-rose-700 text-[10px] font-black px-1.5 py-0.5 rounded-full">
                                    {urgentReminders.length} oggi
                                  </span>
                                ) : coachRemindersList.filter(r => !r.isCompleted).length > 0 ? (
                                  <span className="bg-amber-100 text-amber-700 text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                                    {coachRemindersList.filter(r => !r.isCompleted).length}
                                  </span>
                                ) : null}
                              </button>
                            )}
                            {currentCoachId && (
                              <>
                                <div className="border-t border-slate-100 my-1.5 pt-1.5" />
                                <div className="px-4 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                                  🔗 Prenotazioni Clienti
                                </div>
                                <div className="px-4 py-1.5 space-y-1.5">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      const link = `${window.location.origin}?bookingCoachId=${currentCoachId}`;
                                      navigator.clipboard.writeText(link)
                                        .then(() => {
                                          setSuccessMessage('Link copiato negli appunti!');
                                          setTimeout(() => setSuccessMessage(''), 3000);
                                        })
                                        .catch(() => {
                                          setErrorMessage(`Copia il link manualmente: ${link}`);
                                          setTimeout(() => setErrorMessage(''), 5000);
                                        });
                                      setIsUtilityDropdownOpen(false);
                                    }}
                                    className="w-full text-center px-3 py-2 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-emerald-700 rounded-xl text-[11px] font-bold transition-all cursor-pointer block"
                                  >
                                    📋 Copia Link Cliente
                                  </button>
                                </div>
                              </>
                            )}
                            <div className="border-t border-slate-100 my-1.5 pt-1.5" />
                            <button
                              id="btn-admin-toggle"
                              type="button"
                              onClick={() => {
                                setIsUtilityDropdownOpen(false);
                                if (isAdminMode) {
                                  setIsAdminMode(false);
                                  setShowAdminDropdown(false);
                                  setShowCoachMgmt(false);
                                  setSuccessMessage('Modalità Amministratore disattivata.');
                                  setTimeout(() => setSuccessMessage(''), 3000);
                                } else {
                                  setShowAdminLoginModal(true);
                                  setAdminPasswordInput('');
                                }
                              }}
                              className={`w-full text-left px-4 py-2.5 md:py-2 text-xs flex items-center gap-2.5 font-bold transition-colors cursor-pointer ${
                                isAdminMode 
                                  ? 'hover:bg-red-50 text-red-700 hover:text-red-800' 
                                  : 'hover:bg-amber-50 text-amber-800 hover:text-amber-900'
                              }`}
                            >
                              <Shield className={`w-3.5 h-3.5 ${isAdminMode ? 'text-red-600' : 'text-amber-600'}`} />
                              <span>{isAdminMode ? 'Disattiva Amministratore' : 'Accedi Admin'}</span>
                            </button>
                          </div>
                          <div className="md:hidden shrink-0 border-t border-slate-100 p-2.5 bg-slate-50">
                            <button
                              type="button"
                              onClick={() => setIsUtilityDropdownOpen(false)}
                              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition-colors cursor-pointer"
                            >
                              Chiudi
                            </button>
                          </div>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}

              {isAdminMode && (
                <button
                  id="btn-pending-registrations"
                  type="button"
                  onClick={() => setShowPendingRegistrationsModal(true)}
                  className="relative p-2 rounded-lg text-amber-800 hover:text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 transition-all cursor-pointer flex items-center justify-center"
                  title={`${pendingRegistrations.length} Richieste registrazione coach in attesa`}
                >
                  <UserPlus className="w-4 h-4" />
                  {pendingRegistrations.length > 0 && (
                    <span className="absolute -top-1.5 -right-1.5 bg-red-500 text-white font-extrabold text-[9px] w-4.5 h-4.5 flex items-center justify-center rounded-full border border-white animate-bounce">
                      {pendingRegistrations.length}
                    </span>
                  )}
                </button>
              )}

              {isAdminMode && (
                <div className="relative">
                  <button
                    id="btn-admin-dropdown-toggle"
                    type="button"
                    onClick={() => {
                      setIsAdminCoachPickerOpen(false);
                      setIsUtilityDropdownOpen(false);
                      setShowAdminDropdown(prev => !prev);
                    }}
                    className="px-2.5 sm:px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 flex items-center gap-1 cursor-pointer bg-slate-800 hover:bg-slate-700 text-white border border-slate-700 shadow-sm"
                  >
                    <Settings className="w-3.5 h-3.5" />
                    Strumenti ▾
                  </button>

                  {showAdminDropdown && (
                    <>
                      {/* Mobile & desktop backdrop to close admin dropdown on tap outside */}
                      <div 
                        className="fixed inset-0 bg-slate-900/45 md:bg-transparent z-[100]" 
                        onClick={() => setShowAdminDropdown(false)} 
                      />
                      <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 pointer-events-none md:static md:inset-auto md:block md:p-0">
                        <div className="pointer-events-auto w-full max-w-sm md:absolute md:right-0 md:top-auto md:mt-2 md:w-72 bg-white rounded-2xl shadow-2xl md:shadow-xl border border-slate-200 p-4 space-y-4 z-[110] text-slate-800 max-h-[80dvh] md:max-h-[75vh] overflow-y-auto">
                          <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                            <h4 className="font-display font-bold text-xs uppercase tracking-wider text-slate-500 flex items-center gap-1">
                              <Shield className="w-3.5 h-3.5 text-emerald-600" />
                              Strumenti Admin
                            </h4>
                            <button
                              type="button"
                              onClick={() => setShowAdminDropdown(false)}
                              className="text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 p-1.5 rounded-lg cursor-pointer transition-colors"
                              aria-label="Chiudi strumenti admin"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>


                      {/* USER PASSWORDS / PINS MANAGEMENT */}
                      <div className="space-y-1.5 text-left">
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                          🔑 Modifica PIN Operatori
                        </label>
                        <select
                          value={selectedCoachToChangePin}
                          onChange={(e) => {
                            setSelectedCoachToChangePin(e.target.value);
                            const coach = coaches.find(c => c.id === e.target.value);
                            setNewPinForSelectedCoach(coach?.pin || '');
                          }}
                          className="w-full text-xs border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 outline-none bg-slate-50"
                        >
                          <option value="">Seleziona Coach...</option>
                          {coaches.map(c => (
                            <option key={c.id} value={c.id}>
                              {c.name} {c.id === currentCoachId ? '(Tu)' : ''} {c.isAdmin ? '👑' : ''}
                            </option>
                          ))}
                        </select>
                        {selectedCoachToChangePin && (
                          <div className="space-y-1.5 mt-1.5 animate-slide-down">
                            <input
                              type="text"
                              maxLength={4}
                              pattern="[0-9]*"
                              placeholder="Nuovo PIN (4 cifre)"
                              value={newPinForSelectedCoach}
                              onChange={(e) => setNewPinForSelectedCoach(e.target.value.replace(/\D/g, ''))}
                              className="w-full text-xs border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 outline-none font-mono"
                            />
                            <button
                              type="button"
                              onClick={async () => {
                                if (!selectedCoachToChangePin) return;
                                try {
                                  const response = await fetch(`/api/coaches/${selectedCoachToChangePin}`, {
                                    method: 'PUT',
                                    headers: { 'Content-Type': 'application/json' },
                                    body: JSON.stringify({ pin: newPinForSelectedCoach })
                                  });
                                  if (!response.ok) {
                                    const errData = await response.json();
                                    throw new Error(errData.error || "Errore durante l'aggiornamento.");
                                  }
                                  setSuccessMessage("PIN utente aggiornato con successo!");
                                  setTimeout(() => setSuccessMessage(''), 3000);
                                  await fetchData();
                                  setSelectedCoachToChangePin('');
                                  setNewPinForSelectedCoach('');
                                  setShowAdminDropdown(false);
                                } catch (err: any) {
                                  setErrorMessage(err.message || 'Impossibile aggiornare il PIN.');
                                  setTimeout(() => setErrorMessage(''), 4000);
                                }
                              }}
                              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold py-1.5 rounded-lg transition-all cursor-pointer"
                            >
                              Salva PIN Coach
                            </button>
                          </div>
                        )}
                      </div>

                      {/* ADMIN PASSWORD CHANGE */}
                      <div className="space-y-1.5 pt-2 border-t border-slate-100 text-left">
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                          🛡 Cambia Password Accesso Admin
                        </label>
                        <input
                          type="password"
                          placeholder="Nuova Password Admin"
                          value={newAdminPasswordInput}
                          onChange={(e) => setNewAdminPasswordInput(e.target.value)}
                          className="w-full text-xs border border-slate-200 rounded-lg p-2 focus:ring-1 focus:ring-emerald-500 outline-none"
                        />
                        <button
                          type="button"
                          onClick={async () => {
                            if (!newAdminPasswordInput.trim()) return;
                            try {
                              const response = await fetch('/api/admin/config', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ adminPassword: newAdminPasswordInput.trim() })
                              });
                              if (!response.ok) throw new Error("Errore durante l'aggiornamento.");
                              setSuccessMessage("Password Amministratore aggiornata!");
                              setTimeout(() => setSuccessMessage(''), 3000);
                              setAdminPassword(newAdminPasswordInput.trim());
                              setNewAdminPasswordInput('');
                              setShowAdminDropdown(false);
                            } catch (err: any) {
                              setErrorMessage(err.message || 'Impossibile salvare la password.');
                              setTimeout(() => setErrorMessage(''), 4000);
                            }
                          }}
                          disabled={!newAdminPasswordInput.trim()}
                          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-bold py-1.5 rounded-lg transition-all cursor-pointer disabled:opacity-50"
                        >
                          Salva Nuova Password Admin
                        </button>
                      </div>

                      {/* QUICK SYSTEM CONTROLS */}
                      <div className="space-y-1.5 pt-2 border-t border-slate-100 text-left">
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wide">
                          ⚙️ Gestione Rapida
                        </label>
                        <div className="grid grid-cols-1 gap-1.5 text-left">
                          <button
                            type="button"
                            onClick={() => {
                              setShowCoachMgmt(!showCoachMgmt);
                              setShowAdminDropdown(false);
                            }}
                            className="w-full text-left text-xs text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 px-2 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer font-semibold"
                          >
                            <Users className="w-3.5 h-3.5" />
                            {showCoachMgmt ? 'Nascondi Gestione Coach' : 'Apri Gestione Coach'}
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedMultiTimes([]);
                              setShowCustomSlotModal(true);
                              setShowAdminDropdown(false);
                            }}
                            className="w-full text-left text-xs text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 px-2 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer font-semibold"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Aggiungi Turno Personalizzato
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('resoconto');
                              setShowAdminDropdown(false);
                            }}
                            className="w-full text-left text-xs text-slate-600 hover:text-emerald-700 hover:bg-emerald-50 px-2 py-1.5 rounded-lg transition-all flex items-center gap-1.5 cursor-pointer font-semibold"
                          >
                            <Calendar className="w-3.5 h-3.5" />
                            Apri Resoconto Giornaliero
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </>
                  )}
                </div>
              )}

              <div className="hidden md:block shrink-0">
                <PWAInstallButton variant="header" />
              </div>
            </div>
          )}
          </div>

          {/* Slim Compact Stats Bar for Mobile & iPad (< xl) — cleanly aligned, zero collision */}
          {(isLoggedIn || isAdminMode) && (
            <div className="xl:hidden w-full grid grid-cols-3 divide-x divide-slate-200 text-xs bg-slate-50 py-1.5 px-2 rounded-xl border border-slate-200/80">
              <div className="px-2 flex flex-col md:flex-row items-center justify-center gap-0.5 md:gap-2 text-center">
                <span className="font-extrabold text-slate-800 text-sm leading-tight">{totalBookingsCount}</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Ospiti Totali</span>
              </div>
              <div className="px-2 flex flex-col md:flex-row items-center justify-center gap-0.5 md:gap-2 text-center">
                <span className="font-extrabold text-emerald-600 text-sm leading-tight">{totalConfirmedCount}</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Confermati</span>
              </div>
              <div className="px-2 flex flex-col md:flex-row items-center justify-center gap-0.5 md:gap-2 text-center">
                <span className="font-extrabold text-amber-500 text-sm leading-tight">{totalReserveCount}</span>
                <span className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">In Riserva</span>
              </div>
            </div>
          )}

        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 pb-24 md:pb-8 space-y-6">

        {!isLoggedIn && !isAdminMode ? (
          <div className="max-w-md w-full mx-auto py-8 sm:py-12 px-2 sm:px-4">
            <div className="bg-white rounded-3xl shadow-xl border border-slate-200/80 p-6 sm:p-8 space-y-6 animate-scale-up">
              
              <div className="text-center space-y-3">
                <div className="inline-flex overflow-hidden rounded-3xl border border-slate-200 shadow-md w-32 h-32 sm:w-36 sm:h-36 mx-auto bg-white p-0">
                  <img 
                    src={logoUrl} 
                    alt="The Wellness Hub Logo" 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div>
                  <h2 className="font-display font-bold text-2xl text-slate-900 tracking-tight">The Wellness Hub Planner</h2>
                  <p className="text-xs text-slate-500 mt-1">Seleziona il tuo profilo operatore per iniziare ad operare sul calendario.</p>
                </div>
                <PWAInstallButton variant="banner" />
              </div>

              {/* Dynamic alert notices */}
              {errorMessage && (
                <div className="bg-red-50 text-red-700 text-xs p-3.5 rounded-xl border border-red-100 flex items-start gap-2 animate-shake">
                  <X className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{errorMessage}</span>
                </div>
              )}
              {successMessage && (
                <div className="bg-emerald-50 text-emerald-700 text-xs p-3.5 rounded-xl border border-emerald-100 flex items-start gap-2">
                  <Check className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{successMessage}</span>
                </div>
              )}

              {!loginSelectedCoach ? (
                // Step 1: Select Coach profile
                <div className="space-y-4">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block text-center">Profili Attivi</span>
                  
                  {coaches.length === 0 ? (
                    <div className="text-center py-6 text-slate-400 italic text-xs">
                      Nessun profilo coach configurato. Accedi come Amministratore per aggiungere operatori.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 gap-2.5">
                      {coaches.map(c => {
                        const styles = getCoachColorClasses(c.color);
                        const hasPin = !!c.pin;
                        return (
                          <button
                            key={c.id}
                            onClick={() => {
                              setLoginSelectedCoach(c);
                              setLoginPinInput('');
                              setErrorMessage('');
                              if (!c.pin) {
                                setIsSettingInitialPin(true);
                              } else {
                                setIsSettingInitialPin(false);
                              }
                            }}
                            className="w-full p-4 rounded-xl border border-slate-150 bg-slate-50/50 hover:bg-slate-50 hover:border-slate-300 transition-all text-left flex items-center justify-between cursor-pointer group"
                          >
                            <div className="flex items-center gap-3">
                              <span className={`w-3.5 h-3.5 rounded-full ${styles.solid} group-hover:scale-110 transition-transform`} />
                              <span className="font-semibold text-sm text-slate-800">{c.name}</span>
                            </div>
                            <div className="flex items-center gap-1 text-slate-400">
                              {hasPin ? (
                                <Lock className="w-3.5 h-3.5" />
                              ) : (
                                <span className="text-[10px] bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md font-bold border border-emerald-200">Primo Accesso</span>
                              )}
                              <ChevronRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  )}

                  <div className="pt-4 border-t border-slate-100 flex flex-col gap-2 text-center">
                    <button
                      onClick={() => {
                        setShowAdminLoginModal(true);
                        setAdminPasswordInput('');
                        setErrorMessage('');
                      }}
                      className="text-xs text-slate-500 hover:text-slate-800 font-bold flex items-center justify-center gap-1.5 mx-auto py-1 px-3 rounded-lg hover:bg-slate-100 transition-colors cursor-pointer"
                    >
                      <Shield className="w-4 h-4 text-slate-400" />
                      Sei l&apos;Amministratore? Accedi Qui
                    </button>
                    
                    <button
                      onClick={() => {
                        setShowCoachRegisterModal(true);
                        setErrorMessage('');
                        setSuccessMessage('');
                      }}
                      className="text-xs text-emerald-600 hover:text-emerald-800 font-extrabold flex items-center justify-center gap-1.5 mx-auto py-1 px-3 rounded-lg hover:bg-emerald-50 transition-colors cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4 text-emerald-500" />
                      Sei un nuovo coach? Registrati Qui
                    </button>
                  </div>
                </div>
              ) : (
                // Step 2: Enter PIN
                <div className="space-y-4 animate-fade-in">
                  <div className="flex items-center justify-between">
                    <button
                      onClick={() => {
                        setLoginSelectedCoach(null);
                        setLoginPinInput('');
                        setErrorMessage('');
                        setIsSettingInitialPin(false);
                      }}
                      className="text-xs text-slate-500 hover:text-slate-800 font-bold flex items-center gap-1 cursor-pointer"
                    >
                      <ChevronLeft className="w-3.5 h-3.5" /> Indietro
                    </button>
                    <span className="text-xs font-semibold text-slate-400">Autenticazione</span>
                  </div>

                  <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 text-center space-y-1.5">
                    <div className="flex items-center justify-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${getCoachColorClasses(loginSelectedCoach.color).solid}`} />
                      <span className="font-bold text-slate-800 text-sm">{loginSelectedCoach.name}</span>
                    </div>
                    {isSettingInitialPin ? (
                      <p className="text-[11px] text-amber-600 font-medium">
                        Questo è il tuo primo accesso. Imposta un codice PIN personale a 4 cifre per proteggere le tue prenotazioni.
                      </p>
                    ) : (
                      <p className="text-[11px] text-slate-500">
                        Inserisci il tuo PIN di sicurezza personale a 4 cifre.
                      </p>
                    )}
                  </div>

                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1 text-center">
                        {isSettingInitialPin ? 'Crea Nuovo PIN (4 cifre)' : 'Inserisci il tuo PIN'}
                      </label>
                      <input
                        type="password"
                        required
                        maxLength={4}
                        pattern="[0-9]*"
                        autoFocus
                        placeholder="••••"
                        value={loginPinInput}
                        onChange={(e) => {
                          const val = e.target.value.replace(/\D/g, '');
                          setLoginPinInput(val);
                          if (val.length === 4 && !isSettingInitialPin) {
                            setTimeout(() => {
                              if (loginSelectedCoach.pin === val) {
                                localStorage.setItem('wellness_hub_logged_coach_id', loginSelectedCoach.id);
                                setCurrentCoachId(loginSelectedCoach.id);
                                setIsLoggedIn(true);
                                setLoginSelectedCoach(null);
                                setLoginPinInput('');
                                setSuccessMessage(`Accesso effettuato! Benvenuto ${loginSelectedCoach.name}.`);
                                setTimeout(() => setSuccessMessage(''), 3000);
                              } else {
                                setErrorMessage('PIN non valido. Riprova.');
                              }
                            }, 100);
                          }
                        }}
                        className="w-full text-center text-2xl tracking-widest font-bold border border-slate-200 rounded-2xl px-3.5 py-3 focus:ring-4 focus:ring-emerald-500/20 focus:border-emerald-500 outline-none font-mono bg-slate-50"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loginPinInput.length < 4 || actionLoading}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 rounded-2xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                    >
                      {actionLoading ? (
                        <span className="border-2 border-white border-t-transparent rounded-full w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <Check className="w-4 h-4" />
                          {isSettingInitialPin ? 'Salva PIN e Accedi' : 'Accedi al Calendario'}
                        </>
                      )}
                    </button>
                  </form>
                </div>
              )}

            </div>
          </div>
        ) : (
          <>
            {/* Admin Mode active banner */}
            {isAdminMode && (
          <div className="bg-amber-500/10 border-l-4 border-amber-600 p-4 rounded-xl flex items-center justify-between gap-3 shadow-xs">
            <div className="flex items-center gap-3">
              <Shield className="w-5 h-5 text-amber-700 shrink-0" />
              <div>
                <p className="text-sm text-amber-900 font-extrabold uppercase tracking-wider">Pannello Amministratore Attivo</p>
                <p className="text-xs text-amber-700">Puoi gestire le utenze dei coach, assegnare PIN di accesso e configurare la visibilità di ciascun turno.</p>
              </div>
            </div>
            <span className="bg-amber-600 text-white text-[10px] font-bold px-2 py-1 rounded-md">Bypass PIN Attivo</span>
          </div>
        )}

        {/* Dynamic Alerts */}
        {errorMessage && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-xl flex items-start gap-3 shadow-xs">
            <Info className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
            <div className="flex-1 text-sm text-red-800 font-medium">{errorMessage}</div>
            <button onClick={() => setErrorMessage('')} className="text-red-500 hover:text-red-700 font-bold text-xs">Chiudi</button>
          </div>
        )}

        {successMessage && (
          <div className="bg-emerald-50 border-l-4 border-emerald-500 p-4 rounded-xl flex items-start gap-3 shadow-xs animate-fade-in">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
            <div className="flex-1 text-sm text-emerald-800 font-medium">{successMessage}</div>
            <button onClick={() => setSuccessMessage('')} className="text-emerald-500 hover:text-emerald-700 font-bold text-xs">Chiudi</button>
          </div>
        )}

        {/* Payment Warning / Status Banner */}
        {(() => {
          if (!currentCoachId) return null;
          const statusResult = checkCoachPaymentStatus(currentCoachId);
          if (!statusResult) return null;

          const isBlocked = statusResult.status === 'blocked';
          return (
            <div className={`border-l-4 p-5 rounded-2xl flex flex-col gap-4 shadow-xs animate-fade-in ${
              isBlocked 
                ? 'bg-red-50/70 border-red-500 text-slate-800' 
                : 'bg-amber-50/70 border-amber-500 text-slate-800'
            }`}>
              {/* Header: Title and explanation */}
              <div className="flex items-start gap-3">
                <span className="text-2xl mt-0.5">{statusResult.isPendingVerification ? '⏳' : isBlocked ? '⚠️' : '🔔'}</span>
                <div>
                  <h4 className="text-sm font-extrabold uppercase tracking-wide text-slate-900">
                    {statusResult.isPendingVerification
                      ? 'Verifica Bonifico in Corso: Notifica Inviata all\'Admin'
                      : isBlocked 
                        ? 'Blocco Attivo: Quota Club Scaduta!' 
                        : 'Promemoria: Quota Club in Scadenza!'}
                  </h4>
                  <p className="text-xs mt-1 text-slate-600 font-medium leading-relaxed">
                    Il socio <strong className="font-bold text-slate-900">"{statusResult.member.name}"</strong> (associato a questo profilo coach) {statusResult.isPendingVerification ? 'ha inviato la notifica del bonifico' : isBlocked ? 'non ha versato la quota' : 'ha la quota in scadenza'} per il mese di <strong className="font-bold text-slate-900">{statusResult.monthLabel}</strong>.
                    {statusResult.isPendingVerification
                      ? ' La richiesta è in attesa di controllo contabile da parte dell\'amministratore prima dello sblocco definitivo.'
                      : isBlocked 
                        ? ' Non puoi inserire nuove prenotazioni fino alla verifica del pagamento.' 
                        : ' Ricorda di regolarizzare entro il giorno 5 del mese.'}
                  </p>
                </div>
              </div>

              {/* Dynamic Content: IBAN Details */}
              <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                <div className="flex-1">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    <div className="bg-white p-3 rounded-xl border border-slate-200/80 shadow-2xs">
                      <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider">Intestatario IBAN</span>
                      <strong className="text-slate-800 font-semibold block mt-0.5 select-all">{ibanHolder || "Lorenzo Wellness"}</strong>
                    </div>
                    <div className="bg-white p-3 rounded-xl border border-slate-200/80 shadow-2xs">
                      <span className="block text-[9px] text-slate-400 font-bold uppercase tracking-wider">IBAN per Bonifico</span>
                      <strong className="text-slate-800 font-mono font-bold block mt-0.5 select-all break-all">{iban || "IT00A0000000000000000000000"}</strong>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-500 mt-2 font-medium">
                    Causale da inserire: <strong className="font-semibold text-slate-700">"Quota {statusResult.monthLabel} - {statusResult.member.name}"</strong>
                  </p>
                </div>

                {/* Right / CTA Section: Button to directly confirm bank transfer and notify admin */}
                <div className="shrink-0 flex flex-col gap-2 w-full lg:w-auto">
                  {statusResult.isPendingVerification ? (
                    <div className="w-full sm:w-auto px-4 py-3 rounded-xl text-xs font-bold bg-amber-100/90 text-amber-900 border border-amber-300 flex items-center justify-center gap-2 shadow-xs">
                      <span className="text-base">⏳</span>
                      <span>Notifica Inviata - In Attesa di Approvazione Admin</span>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={paymentInProgress}
                      onClick={() => handleDirectConfirmBankTransfer(statusResult.member, statusResult.ymKey)}
                      className={`w-full sm:w-auto px-5 py-3.5 rounded-xl text-xs sm:text-sm font-black transition-all shadow-md shrink-0 cursor-pointer flex items-center justify-center gap-2 touch-manipulation active:scale-[0.98] ${
                        isBlocked 
                          ? 'bg-red-600 hover:bg-red-700 text-white shadow-red-600/20' 
                          : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-600/20'
                      }`}
                    >
                      {paymentInProgress ? (
                        <>
                          <span className="border-2 border-white border-t-transparent rounded-full w-4 h-4 animate-spin" />
                          <span>Invio notifica all'Admin...</span>
                        </>
                      ) : (
                        <>
                          <span className="text-base">🏦</span>
                          <span>Conferma Bonifico Effettuato (€{statusResult.member.quotaAmount !== undefined ? statusResult.member.quotaAmount : quotaAmount})</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })()}


        {/* COLLAPSIBLE EVENTI ACCORDION */}
        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-xs mb-4">
          <div
            className="w-full flex flex-col md:flex-row md:items-center justify-between p-4 bg-slate-50 hover:bg-slate-100/40 transition-colors text-left"
          >
            {/* Clickable area for toggling the accordion */}
            <div 
              onClick={() => setShowEventsAccordion(!showEventsAccordion)}
              className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 cursor-pointer select-none"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 font-bold text-sm text-slate-800">
                  <span className="text-lg">📅</span>
                  <span>Calendario Eventi del Mese</span>
                  <span className="text-xs text-slate-400 font-semibold ml-1">
                    {showEventsAccordion ? 'Nascondi ▲' : 'Mostra ▾'}
                  </span>
                </div>
                {!showEventsAccordion && (
                  <p className="text-[11px] text-slate-400 font-medium hidden md:block">
                    Clicca per espandere e vedere tutti i dettagli o gestire gli eventi.
                  </p>
                )}
              </div>

              {/* Compact Miniature Preview of upcoming events when COLLAPSED */}
              {!showEventsAccordion && (
                <div className="flex flex-wrap gap-2 items-center">
                  {(() => {
                    const sortedEvents = [...events].sort((a, b) => {
                      const dateTimeA = `${a.date}T${a.time || '00:00'}`;
                      const dateTimeB = `${b.date}T${b.time || '00:00'}`;
                      return dateTimeA.localeCompare(dateTimeB);
                    });
                    const todayStr = getTodayDateStr();
                    let previewEvents = sortedEvents.filter(ev => ev.date >= todayStr);
                    if (previewEvents.length === 0) {
                      previewEvents = sortedEvents.slice(0, 3);
                    } else {
                      previewEvents = previewEvents.slice(0, 3);
                    }

                    if (previewEvents.length === 0) {
                      return <span className="text-[11px] font-semibold text-slate-400 italic">Nessun evento programmato</span>;
                    }

                    return (
                      <div className="flex flex-wrap gap-1.5">
                        {previewEvents.map(event => {
                          const dateParts = event.date.split('-');
                          const ed = Number(dateParts[2]);
                          const em = Number(dateParts[1]);
                          const dayNum = isNaN(ed) ? '?' : ed;
                          const itMonthsShort = ["GEN", "FEB", "MAR", "APR", "MAG", "GIU", "LUG", "AGO", "SET", "OTT", "NOV", "DIC"];
                          const monthName = isNaN(em) || em < 1 || em > 12 ? 'MESE' : itMonthsShort[em - 1];
                          
                          return (
                            <div key={event.id} className="inline-flex items-center gap-1.5 bg-white border border-slate-200 rounded-lg p-1 shadow-3xs max-w-[155px] shrink-0">
                              <div className="flex flex-col items-center justify-center bg-slate-50 border border-slate-150 rounded-md w-7 h-7 shrink-0">
                                <span className="text-[10px] font-black text-slate-850 leading-none">{dayNum}</span>
                                <span className="text-[6.5px] font-bold text-emerald-700 leading-none tracking-tight uppercase">{monthName}</span>
                              </div>
                              <div className="text-left overflow-hidden pr-0.5">
                                <p className="text-[9px] font-bold text-slate-800 truncate max-w-[100px] leading-tight">{event.title}</p>
                                <p className="text-[8px] font-semibold text-slate-400 truncate leading-none">
                                  {event.time ? `🕒 ${event.time}${event.endTime ? ` - ${event.endTime}` : ''}` : ''} {event.location ? `• ${event.location}` : ''}
                                </p>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>

            {/* Quick Action in Header for Admins */}
            {isAdminMode && (
              <button
                type="button"
                onClick={() => {
                  setEditingEventId(null);
                  setEventFormTitle('');
                  setEventFormDate(getTodayDateStr());
                  setEventFormTime('20:00');
                  setEventFormEndTime('');
                  setEventFormLocation('');
                  setEventFormDescription('');
                  setShowEventFormModal(true);
                }}
                className="mt-2 md:mt-0 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-[10px] py-1.5 px-3 rounded-lg transition-all shadow-2xs flex items-center gap-1 cursor-pointer self-start md:self-auto shrink-0"
              >
                <Plus className="w-3 h-3" />
                Aggiungi
              </button>
            )}
          </div>

          {showEventsAccordion && (
            <div className="p-5 border-t border-slate-150 bg-white space-y-4 animate-slide-down">
              {events.length === 0 ? (
                <div className="text-center py-6 text-slate-400 italic text-xs space-y-3">
                  <p>Nessun evento in calendario per questo mese.</p>
                  {isAdminMode && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingEventId(null);
                        setEventFormTitle('');
                        setEventFormDate(getTodayDateStr());
                        setEventFormTime('20:00');
                        setEventFormEndTime('');
                        setEventFormLocation('');
                        setEventFormDescription('');
                        setShowEventFormModal(true);
                      }}
                      className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-[10px] py-1.5 px-3 rounded-lg transition-colors inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Plus className="w-3 h-3" /> Aggiungi Primo Evento
                    </button>
                  )}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
                  {[...events]
                    .sort((a, b) => {
                      const dateTimeA = `${a.date}T${a.time || '00:00'}`;
                      const dateTimeB = `${b.date}T${b.time || '00:00'}`;
                      return dateTimeA.localeCompare(dateTimeB);
                    })
                    .map((event) => {
                      const dateObj = new Date(event.date);
                      const dayNum = isNaN(dateObj.getTime()) ? '?' : dateObj.getDate();
                      const itMonthsShort = ["GEN", "FEB", "MAR", "APR", "MAG", "GIU", "LUG", "AGO", "SET", "OTT", "NOV", "DIC"];
                      const monthName = isNaN(dateObj.getTime()) ? 'MESE' : itMonthsShort[dateObj.getMonth()];
                      const dayOfWeekNames = ["Domenica", "Lunedì", "Martedì", "Mercoledì", "Giovedì", "Venerdì", "Sabato"];
                      const dayOfWeek = isNaN(dateObj.getTime()) ? '' : dayOfWeekNames[dateObj.getDay()];
                      const fullItalianDate = isNaN(dateObj.getTime())
                        ? event.date
                        : `${dayOfWeek} ${dayNum} ${["Gennaio", "Febbraio", "Marzo", "Aprile", "Maggio", "Giugno", "Luglio", "Agosto", "Settembre", "Ottobre", "Novembre", "Dicembre"][dateObj.getMonth()]} ${dateObj.getFullYear()}`;

                      return (
                        <div
                          key={event.id}
                          className="bg-white border border-slate-200 hover:border-slate-350 hover:shadow-sm transition-all duration-300 rounded-xl p-4 flex gap-4 items-start relative overflow-hidden"
                        >
                          {/* Event Date Badge */}
                          <div className="flex flex-col items-center justify-center bg-slate-50 border border-slate-150 rounded-xl w-12 h-12 shrink-0 shadow-3xs gap-0.5">
                            <span className="text-lg font-black text-slate-850 leading-none">
                              {dayNum}
                            </span>
                            <span className="text-[8px] font-black text-emerald-700 tracking-wider uppercase leading-none">
                              {monthName}
                            </span>
                          </div>

                          {/* Event Details Content */}
                          <div className="flex-1 min-w-0 space-y-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <h4 className="font-display font-extrabold text-xs text-slate-900 tracking-tight leading-tight truncate max-w-[200px]">
                                {event.title}
                              </h4>
                              {event.time && (
                                <span className="inline-flex items-center gap-0.5 bg-slate-100 text-slate-650 text-[9px] font-bold px-1.5 py-0.5 rounded border border-slate-200">
                                  {event.time}{event.endTime ? ` - ${event.endTime}` : ''}
                                </span>
                              )}
                              {event.location && (
                                <span className="inline-flex items-center text-emerald-700 text-[9px] font-bold">
                                  📍 {event.location}
                                </span>
                              )}
                            </div>

                            <p className="text-[10px] text-slate-400 font-semibold leading-tight">
                              {fullItalianDate}
                            </p>

                            {event.description && (
                              <p className="text-[11px] text-slate-600 font-medium leading-relaxed whitespace-pre-line bg-slate-50/50 p-2.5 rounded-lg border border-slate-100 mt-1">
                                {event.description}
                              </p>
                            )}
                          </div>

                          {/* Admin Action buttons */}
                          {isAdminMode && (
                            <div className="flex gap-1 shrink-0 self-center">
                              <button
                                onClick={() => {
                                  setEditingEventId(event.id);
                                  setEventFormTitle(event.title);
                                  setEventFormDate(event.date);
                                  setEventFormTime(event.time || '20:00');
                                  setEventFormEndTime(event.endTime || '');
                                  setEventFormLocation(event.location || '');
                                  setEventFormDescription(event.description || '');
                                  setShowEventFormModal(true);
                                }}
                                className="p-1.5 text-slate-500 hover:text-slate-850 hover:bg-slate-100 rounded-md transition-colors cursor-pointer border border-slate-150"
                                title="Modifica Evento"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                onClick={() => handleDeleteEvent(event.id)}
                                className="p-1.5 text-rose-500 hover:text-rose-700 hover:bg-rose-50 rounded-md transition-colors cursor-pointer border border-slate-150"
                                title="Elimina Evento"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Coach Management Section (Collapsible) */}
        {isAdminMode && showCoachMgmt && (
          <section className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs animate-slide-down space-y-5">
            {/* Header of Panel */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-emerald-600" />
                <h2 className="font-display font-bold text-lg text-slate-800">
                  Pannello di Gestione
                </h2>
              </div>
              <button 
                onClick={() => {
                  setShowCoachMgmt(false);
                  setEditingCoachId(null);
                }} 
                className="text-slate-400 hover:text-slate-600 text-sm font-semibold cursor-pointer"
              >
                Nascondi
              </button>
            </div>

            {/* Sub-tabs Navigation */}
            <div className="flex flex-wrap border-b border-slate-200 gap-2 pb-px text-xs font-bold">
              <button
                type="button"
                onClick={() => setAdminMgmtTab('coaches')}
                className={`pb-2 px-3 border-b-2 transition-all cursor-pointer ${
                  adminMgmtTab === 'coaches'
                    ? 'border-emerald-600 text-emerald-700 font-extrabold'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                👥 Utenze Coach ({coaches.length})
              </button>
              <button
                type="button"
                onClick={() => setAdminMgmtTab('members')}
                className={`pb-2 px-3 border-b-2 transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                  adminMgmtTab === 'members'
                    ? 'border-emerald-600 text-emerald-700 font-extrabold'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                💳 Soci & Quote Club ({members.length})
                {paymentRequests.filter(pr => pr.status === 'pending').length > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-500 text-white font-extrabold animate-pulse">
                    {paymentRequests.filter(pr => pr.status === 'pending').length} da verificare
                  </span>
                )}
              </button>
              <button
                type="button"
                onClick={() => setAdminMgmtTab('settings')}
                className={`pb-2 px-3 border-b-2 transition-all cursor-pointer ${
                  adminMgmtTab === 'settings'
                    ? 'border-emerald-600 text-emerald-700 font-extrabold'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                ⚙️ Impostazioni Generali
              </button>
              <button
                type="button"
                onClick={() => setAdminMgmtTab('notifications')}
                className={`pb-2 px-3 border-b-2 transition-all cursor-pointer ${
                  adminMgmtTab === 'notifications'
                    ? 'border-emerald-600 text-emerald-700 font-extrabold'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                🔔 Notifiche Coach
              </button>
              <button
                type="button"
                onClick={() => {
                  setAdminMgmtTab('logs');
                  fetchBookingLogs();
                }}
                className={`pb-2 px-3 border-b-2 transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                  adminMgmtTab === 'logs'
                    ? 'border-emerald-600 text-emerald-700 font-extrabold'
                    : 'border-transparent text-slate-400 hover:text-slate-600'
                }`}
              >
                📜 Cronologia &amp; Modifiche{bookingLogs.length > 0 ? ` (${bookingLogs.length})` : ''}
              </button>
            </div>

            {/* Tab Content: 1. COACHES */}
            {adminMgmtTab === 'coaches' && (
              <div className="grid md:grid-cols-2 gap-6 animate-fade-in">
                {/* Form to Add / Edit Coach */}
                {editingCoachId ? (
                  <form onSubmit={handleEditCoachSubmit} className="space-y-3 bg-blue-50/50 p-4 rounded-xl border border-blue-200">
                    <div className="flex items-center justify-between">
                      <h3 className="text-sm font-bold text-blue-800 flex items-center gap-1.5">
                        <Pencil className="w-3.5 h-3.5" /> Modifica Utenza Coach
                      </h3>
                      <button
                        type="button"
                        onClick={() => setEditingCoachId(null)}
                        className="text-xs text-slate-500 hover:text-slate-800 font-semibold underline cursor-pointer"
                      >
                        Annulla
                      </button>
                    </div>
                    
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Nome Coach</label>
                      <input
                        type="text"
                        required
                        value={editingCoachName}
                        onChange={(e) => setEditingCoachName(e.target.value)}
                        className="w-full text-sm bg-white border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">PIN di Sicurezza (4 cifre)</label>
                      <input
                        type="text"
                        maxLength={4}
                        pattern="[0-9]*"
                        value={editingCoachPin}
                        onChange={(e) => setEditingCoachPin(e.target.value.replace(/\D/g, ''))}
                        placeholder="Lascia vuoto per nessun PIN"
                        className="w-full text-sm bg-white border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 outline-none font-mono"
                      />
                      <p className="text-[10px] text-slate-400 mt-0.5">Se impostato, l'accesso a questa utenza richiederà questo PIN.</p>
                    </div>

                    <div className="space-y-2 py-1">
                      <div className="flex items-start gap-2 bg-emerald-50/70 border border-emerald-200/80 rounded-lg p-2.5">
                        <input
                          id="edit-can-create-slots-checkbox"
                          type="checkbox"
                          checked={editingCoachCanCreateSlots}
                          onChange={(e) => setEditingCoachCanCreateSlots(e.target.checked)}
                          className="w-4 h-4 mt-0.5 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500 cursor-pointer"
                        />
                        <label htmlFor="edit-can-create-slots-checkbox" className="cursor-pointer">
                          <span className="text-xs font-bold text-emerald-900 flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-emerald-600" />
                            Autorizza inserimento turni
                          </span>
                          <span className="block text-[10px] text-emerald-700/90 mt-0.5">
                            Permette solo di aggiungere nuovi turni di prenotazione, senza altri privilegi Admin.
                          </span>
                        </label>
                      </div>

                      <div className="flex items-center gap-2 pt-0.5">
                        <input
                          id="edit-is-admin-checkbox"
                          type="checkbox"
                          checked={editingCoachIsAdmin}
                          onChange={(e) => setEditingCoachIsAdmin(e.target.checked)}
                          className="w-4 h-4 text-blue-600 border-slate-300 rounded focus:ring-blue-500 cursor-pointer"
                        />
                        <label htmlFor="edit-is-admin-checkbox" className="text-xs font-bold text-slate-700 flex items-center gap-1 cursor-pointer">
                          <Shield className="w-3.5 h-3.5 text-blue-600" />
                          Privilegi Amministratore completi (Admin)
                        </label>
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Check className="w-4 h-4" />
                      Salva Modifiche
                    </button>
                  </form>
                ) : (
                  <form onSubmit={handleAddCoach} className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200/80">
                    <h3 className="text-sm font-bold text-slate-700">Aggiungi Nuovo Coach</h3>
                    <div>
                      <label className="block text-xs font-semibold text-slate-500 mb-1">Nome Coach</label>
                      <input
                        type="text"
                        required
                        value={newCoachName}
                        onChange={(e) => setNewCoachName(e.target.value)}
                        placeholder="Es. Roberta, Giorgio"
                        className="w-full text-sm bg-white border border-slate-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 outline-none"
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2 px-3 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <UserPlus className="w-4 h-4" />
                      Salva Coach
                    </button>
                  </form>
                )}

                {/* List of current Coaches with Edit, Slot-Permission toggle, and Delete capability */}
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-slate-700">Coach Attivi nel Sistema</h3>
                  <div className="max-h-72 overflow-y-auto space-y-2 pr-1">
                    {coaches.map(c => {
                      const styles = getCoachColorClasses(c.color);
                      const weeklyCount = getCoachWeeklyConfirmedCount(c.id);
                      const hasPin = !!c.pin;
                      const isCoachAdmin = !!c.isAdmin;
                      const hasSlotPermission = !!c.canCreateSlots;
                      return (
                        <div key={c.id} className="flex items-center justify-between gap-2 p-2.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className={`w-3 h-3 rounded-full shrink-0 ${styles.solid}`} />
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <button
                                  type="button"
                                  onClick={() => setSelectedCoachForDetails(c)}
                                  className="text-sm font-bold text-slate-800 hover:text-emerald-600 hover:underline transition-all text-left cursor-pointer truncate"
                                  title="Visualizza anagrafica coach"
                                >
                                  {c.name}
                                </button>
                                {isCoachAdmin && (
                                  <span className="bg-red-50 text-red-700 text-[9px] font-bold px-1.5 py-0.5 rounded border border-red-200 flex items-center gap-0.5">
                                    <Shield className="w-2.5 h-2.5" /> Admin
                                  </span>
                                )}
                                {!isCoachAdmin && hasSlotPermission && (
                                  <span className="bg-emerald-50 text-emerald-700 text-[9px] font-bold px-1.5 py-0.5 rounded border border-emerald-200 flex items-center gap-0.5">
                                    <Calendar className="w-2.5 h-2.5" /> Crea Turni
                                  </span>
                                )}
                                {hasPin && (
                                  <span className="bg-slate-100 text-slate-600 text-[9px] font-medium px-1.5 py-0.5 rounded border border-slate-200 flex items-center gap-0.5" title={`PIN protetto: ${c.pin}`}>
                                    <Lock className="w-2.5 h-2.5" /> PIN: {c.pin}
                                  </span>
                                )}
                              </div>
                              <span className="block text-[10px] text-slate-500">{weeklyCount} ospiti confermati questa settimana</span>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 shrink-0">
                            {!isCoachAdmin && (
                              <button
                                type="button"
                                disabled={actionLoading}
                                onClick={() => handleToggleCoachSlotPermission(c)}
                                className={`px-2 py-1 rounded-lg text-[10px] font-bold border transition-all flex items-center gap-1 cursor-pointer whitespace-nowrap ${
                                  hasSlotPermission
                                    ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-600 shadow-2xs'
                                    : 'bg-slate-50 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 border-slate-200 hover:border-emerald-200'
                                }`}
                                title={
                                  hasSlotPermission
                                    ? 'Revoca autorizzazione inserimento turni'
                                    : 'Autorizza solo l\'inserimento di nuovi turni di prenotazione'
                                }
                              >
                                <Calendar className="w-3 h-3 shrink-0" />
                                <span>{hasSlotPermission ? 'Turni: Sì' : '+ Turni'}</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => {
                                setEditingCoachId(c.id);
                                setEditingCoachName(c.name);
                                setEditingCoachColor(c.color);
                                setEditingCoachPin(c.pin || '');
                                setEditingCoachIsAdmin(!!c.isAdmin);
                                setEditingCoachCanCreateSlots(!!c.canCreateSlots);
                              }}
                              className="p-1.5 text-slate-400 hover:text-blue-600 rounded-lg hover:bg-blue-50 transition-colors cursor-pointer"
                              title="Modifica Utenza (PIN, Permessi, Colore)"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            
                            <button
                              type="button"
                              onClick={() => handleDeleteCoach(c.id, c.name)}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                              title="Rimuovi Coach"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Tab Content: 2. MEMBERS & QUOTAS */}
            {adminMgmtTab === 'members' && (
              <div className="space-y-4 animate-fade-in">
                <div className="flex flex-col md:flex-row items-center justify-between gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                  {/* Search socio */}
                  <div className="w-full md:w-1/2">
                    <label className="block text-xs font-bold text-slate-500 mb-1">Cerca Socio</label>
                    <input
                      type="text"
                      value={memberSearchQuery}
                      onChange={(e) => setMemberSearchQuery(e.target.value)}
                      placeholder="Filtra per nome socio..."
                      className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  {/* Add manual socio */}
                  <form onSubmit={handleAddMember} className="w-full md:w-1/2 flex flex-col sm:flex-row items-end gap-2 bg-white p-3 rounded-xl border border-slate-200/60 shadow-xs">
                    <div className="flex-1 w-full">
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">Registra Nuovo Socio Manualmente</label>
                      <input
                        type="text"
                        required
                        value={newMemberName}
                        onChange={(e) => setNewMemberName(e.target.value)}
                        placeholder="Nome e cognome socio..."
                        className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-emerald-500"
                      />
                    </div>
                    <div className="w-full sm:w-44">
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">Coach Associato</label>
                      <select
                        value={newMemberCoachId}
                        onChange={(e) => setNewMemberCoachId(e.target.value)}
                        className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-emerald-500 font-semibold text-slate-700 h-[34px]"
                      >
                        <option value="">-- Nessuno --</option>
                        {coaches.map(c => {
                          const isAssigned = members.some(m => m.coachId === c.id);
                          return (
                            <option key={c.id} value={c.id} disabled={isAssigned}>
                              {c.name} {isAssigned ? ' (Già associato)' : ''}
                            </option>
                          );
                        })}
                      </select>
                    </div>
                    <div className="w-full sm:w-24">
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">Quota (€)</label>
                      <input
                        type="number"
                        min="1"
                        value={newMemberQuota}
                        onChange={(e) => setNewMemberQuota(e.target.value)}
                        placeholder={`${quotaAmount}`}
                        className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-emerald-500 font-mono font-semibold text-slate-700 h-[34px]"
                      />
                    </div>
                    <div className="w-full sm:w-36">
                      <label className="block text-[10px] font-bold text-slate-500 mb-1">1° Mese</label>
                      <select
                        value={newMemberFirstMonthFree ? 'free' : 'paid'}
                        onChange={(e) => setNewMemberFirstMonthFree(e.target.value === 'free')}
                        className="w-full text-xs bg-white border border-slate-200 rounded-lg px-2 py-1 outline-none focus:ring-1 focus:ring-emerald-500 font-semibold text-slate-700 h-[34px] cursor-pointer"
                      >
                        <option value="free">🎁 Gratis (Omaggio)</option>
                        <option value="paid">💳 Da Pagare</option>
                      </select>
                    </div>
                    <button
                      type="submit"
                      disabled={actionLoading || !newMemberName.trim()}
                      className="w-full sm:w-auto bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-lg transition-colors cursor-pointer whitespace-nowrap h-[34px]"
                    >
                      Aggiungi
                    </button>
                  </form>
                </div>

                {/* Info Box about deadline block */}
                <div className="bg-amber-50 border border-amber-200 p-3 rounded-xl text-xs text-amber-800 flex gap-2">
                  <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold">Regola delle Quote Mensili:</span> Le quote possono essere versate entro il <strong className="underline">5 del mese</strong>. Fino al giorno 5 il coach riceve solo un promemoria e può continuare a prenotare liberamente. Dal giorno 6 del mese, in caso di mancato pagamento, scatta il <strong>blocco automatico</strong> dell'inserimento nuove prenotazioni finché la quota non viene registrata come saldata.
                  </div>
                </div>

                {/* Bonifici in attesa di verifica da parte dell'Admin */}
                {paymentRequests.filter(pr => pr.status === 'pending').length > 0 && (
                  <div className="bg-amber-50/90 border-2 border-amber-300 p-4 rounded-2xl shadow-xs space-y-3 animate-fade-in">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <span className="text-2xl animate-bounce">🔔</span>
                        <div>
                          <h4 className="text-xs font-black text-amber-950 uppercase tracking-wider flex items-center gap-2">
                            Bonifici da Verificare e Approvare ({paymentRequests.filter(pr => pr.status === 'pending').length})
                            <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-500 text-white font-extrabold">In Attesa</span>
                          </h4>
                          <p className="text-[11px] text-amber-800 font-medium">
                            I seguenti soci hanno effettuato il bonifico bancario. Verifica l'accredito sul tuo conto e clicca su <strong>"Approva e Sblocca"</strong> per attivare immediatamente le prenotazioni.
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                      {paymentRequests
                        .filter(pr => pr.status === 'pending')
                        .map(pr => (
                          <div key={pr.id} className="bg-white p-3.5 rounded-xl border border-amber-200 shadow-2xs space-y-2.5">
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <span className="text-xs font-black text-slate-800 block">{pr.memberName}</span>
                                <span className="text-[10px] text-slate-500 block">
                                  Coach: <strong className="text-slate-700">{pr.coachName || 'Non associato'}</strong>
                                </span>
                                <span className="text-[10px] text-emerald-700 font-bold block mt-0.5">
                                  Quota {pr.monthLabel} • <span className="font-mono text-xs font-black">€{pr.amount}</span>
                                </span>
                              </div>
                              <span className="px-2 py-0.5 bg-amber-100 text-amber-800 border border-amber-200 rounded-md text-[9px] font-bold">
                                In Attesa
                              </span>
                            </div>

                            {(pr.cro || pr.notes) && (
                              <div className="bg-slate-50 p-2.5 rounded-lg text-[10px] text-slate-600 border border-slate-100 space-y-0.5">
                                {pr.cro && (
                                  <div><strong className="text-slate-700">CRO/Rif:</strong> <span className="font-mono font-semibold">{pr.cro}</span></div>
                                )}
                                {pr.notes && (
                                  <div><strong className="text-slate-700">Note socio:</strong> {pr.notes}</div>
                                )}
                              </div>
                            )}

                            <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-100">
                              <span className="text-[9px] text-slate-400">
                                {new Date(pr.createdAt).toLocaleDateString('it-IT')} alle {new Date(pr.createdAt).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}
                              </span>
                              <div className="flex gap-1.5">
                                <button
                                  type="button"
                                  disabled={actionLoading}
                                  onClick={() => handleRejectPaymentRequest(pr.id)}
                                  className="px-2.5 py-1.5 rounded-lg text-[10px] font-bold bg-slate-100 hover:bg-rose-50 text-slate-600 hover:text-rose-700 transition-colors cursor-pointer"
                                  title="Segnala non pervenuto o rifiuta"
                                >
                                  Rifiuta
                                </button>
                                <button
                                  type="button"
                                  disabled={actionLoading}
                                  onClick={() => handleApprovePaymentRequest(pr.id)}
                                  className="px-3 py-1.5 rounded-lg text-[10px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-all shadow-xs cursor-pointer flex items-center gap-1"
                                >
                                  <Check className="w-3.5 h-3.5" />
                                  Approva e Sblocca
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  </div>
                )}

                {/* Table of Members */}
                <div className="overflow-x-auto border border-slate-100 rounded-xl max-h-96">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="bg-slate-100 text-slate-600 uppercase font-bold text-[10px]">
                        <th className="p-3">Nome Socio</th>
                        <th className="p-3">Coach Associato</th>
                        <th className="p-3">Quota Mensile</th>
                        {getRecentMonths().map(m => (
                          <th key={m.ymKey} className="p-3 text-center">{m.label}</th>
                        ))}
                        <th className="p-3 text-right">Rimuovi</th>
                      </tr>
                    </thead>
                    <tbody>
                      {members
                        .filter(m => m.name.toLowerCase().includes(memberSearchQuery.toLowerCase()))
                        .map(m => {
                          const recentMonths = getRecentMonths();
                          return (
                            <tr key={m.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                              <td className="p-3 font-bold text-slate-800">{m.name}</td>
                              <td className="p-3">
                                <select
                                  value={m.coachId || ''}
                                  disabled={actionLoading}
                                  onChange={(e) => handleUpdateMemberCoach(m, e.target.value)}
                                  className="text-xs bg-white border border-slate-200 rounded-lg p-1 px-2 outline-none focus:ring-1 focus:ring-emerald-500 font-semibold text-slate-700 cursor-pointer animate-fade-in"
                                >
                                  <option value="">-- Nessuno --</option>
                                  {coaches.map(c => {
                                    const isAssignedToOther = members.some(other => other.id !== m.id && other.coachId === c.id);
                                    return (
                                      <option key={c.id} value={c.id} disabled={isAssignedToOther}>
                                        {c.name} {isAssignedToOther ? ' (Già associato)' : ''}
                                      </option>
                                    );
                                  })}
                                </select>
                              </td>
                              <td className="p-3">
                                <MemberQuotaInput
                                  member={m}
                                  defaultQuota={quotaAmount}
                                  onUpdate={handleUpdateMemberQuota}
                                />
                              </td>
                              {recentMonths.map(month => {
                                const regMonth = getMemberRegistrationMonth(m);
                                if (month.ymKey < regMonth) {
                                  return (
                                    <td key={month.ymKey} className="p-3 text-center">
                                      <span className="text-slate-300 font-bold text-xs">-</span>
                                    </td>
                                  );
                                }
                                
                                if (month.ymKey === regMonth) {
                                  const isFree = m.firstMonthFree !== false;
                                  if (isFree) {
                                    return (
                                      <td key={month.ymKey} className="p-3 text-center">
                                        <div className="inline-flex flex-col items-center gap-0.5">
                                          <span className="px-2.5 py-1 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200 inline-flex items-center gap-1 shadow-xs select-none">
                                            🎁 1° Mese Omaggio
                                          </span>
                                          <button
                                            type="button"
                                            disabled={actionLoading}
                                            onClick={() => handleToggleMemberFirstMonthFree(m)}
                                            className="text-[9px] text-slate-400 hover:text-slate-700 underline cursor-pointer transition-colors"
                                            title="Clicca per rendere la quota del 1° mese obbligatoria da pagare"
                                          >
                                            Rendi da pagare
                                          </button>
                                        </div>
                                      </td>
                                    );
                                  } else {
                                    const isPaid = m.payments && m.payments[month.ymKey] !== false;
                                    return (
                                      <td key={month.ymKey} className="p-3 text-center">
                                        <div className="inline-flex flex-col items-center gap-0.5">
                                          <button
                                            type="button"
                                            disabled={actionLoading}
                                            onClick={() => handleTogglePayment(m, month.ymKey, isPaid)}
                                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold transition-all cursor-pointer inline-flex items-center gap-1 shadow-xs ${
                                              isPaid
                                                ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 hover:bg-emerald-200'
                                                : 'bg-rose-100 text-rose-800 border border-rose-200 hover:bg-rose-200'
                                            }`}
                                            title="1° Mese - Clicca per cambiare stato pagamento"
                                          >
                                            {isPaid ? <>✓ 1° M: Pagato</> : <>✗ 1° M: Da Pagare</>}
                                          </button>
                                          <button
                                            type="button"
                                            disabled={actionLoading}
                                            onClick={() => handleToggleMemberFirstMonthFree(m)}
                                            className="text-[9px] text-amber-600 hover:text-amber-800 underline cursor-pointer transition-colors"
                                            title="Clicca per impostare il 1° mese come omaggio/gratis"
                                          >
                                            Rendi omaggio
                                          </button>
                                        </div>
                                      </td>
                                    );
                                  }
                                }

                                const isPaid = m.payments && m.payments[month.ymKey] !== false; // default to true
                                const pendingReq = !isPaid ? paymentRequests.find(pr => pr.memberId === m.id && pr.monthKey === month.ymKey && pr.status === 'pending') : null;

                                return (
                                  <td key={month.ymKey} className="p-3 text-center">
                                    {pendingReq ? (
                                      <div className="inline-flex flex-col items-center gap-1">
                                        <span className="px-2 py-0.5 rounded-full text-[9px] font-black bg-amber-100 text-amber-900 border border-amber-300 shadow-2xs animate-pulse">
                                          ⏳ Bonifico Inviato
                                        </span>
                                        <button
                                          type="button"
                                          disabled={actionLoading}
                                          onClick={() => handleApprovePaymentRequest(pendingReq.id)}
                                          className="px-2.5 py-0.5 rounded-md text-[9px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white transition-all shadow-xs cursor-pointer inline-flex items-center gap-1"
                                          title="Clicca per verificare e approvare subito il bonifico"
                                        >
                                          <Check className="w-3 h-3" /> Approva
                                        </button>
                                      </div>
                                    ) : (
                                      <button
                                        type="button"
                                        disabled={actionLoading}
                                        onClick={() => handleTogglePayment(m, month.ymKey, isPaid)}
                                        className={`px-3 py-1.5 rounded-full text-[10px] font-bold transition-all cursor-pointer inline-flex items-center gap-1 ${
                                          isPaid
                                            ? 'bg-emerald-100 text-emerald-800 border border-emerald-200 hover:bg-emerald-200'
                                            : 'bg-rose-100 text-rose-800 border border-rose-200 hover:bg-rose-200'
                                        }`}
                                      >
                                        {isPaid ? (
                                          <>✓ Pagato</>
                                        ) : (
                                          <>✗ Da Pagare</>
                                        )}
                                      </button>
                                    )}
                                  </td>
                                );
                              })}
                              <td className="p-3 text-right">
                                <button
                                  type="button"
                                  onClick={() => handleDeleteMember(m.id, m.name)}
                                  className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                                  title="Elimina socio"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </td>
                            </tr>
                          );
                        })}
                      {members.filter(m => m.name.toLowerCase().includes(memberSearchQuery.toLowerCase())).length === 0 && (
                        <tr>
                          <td colSpan={6} className="text-center p-8 text-slate-400 italic">
                            Nessun socio trovato.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* Tab Content: 3. SETTINGS */}
            {adminMgmtTab === 'settings' && (
              <form onSubmit={handleSaveSettings} className="space-y-5 max-w-xl animate-fade-in bg-slate-50/50 p-5 rounded-xl border border-slate-100">
                <h3 className="text-sm font-bold text-slate-800">Parametri di Configurazione del Club</h3>
                
                {/* Max Future Weeks visibility slider */}
                <div className="space-y-2">
                  <label className="block text-xs font-bold text-slate-700">
                    Sblocca Settimane Future Visibili ai Soci:
                  </label>
                  <div className="flex items-center gap-4">
                    <select
                      value={maxFutureWeeks}
                      onChange={(e) => setMaxFutureWeeks(Number(e.target.value))}
                      className="text-xs bg-white border border-slate-200 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-emerald-500 font-semibold flex-1"
                    >
                      <option value={1}>Solo 1 settimana successiva (Molto restrittivo)</option>
                      <option value={2}>Massimo 2 settimane successive (Consigliato)</option>
                      <option value={3}>Massimo 3 settimane successive</option>
                      <option value={4}>Massimo 4 settimane successive</option>
                      <option value={8}>Massimo 8 settimane successive (2 mesi)</option>
                      <option value={-1}>Sbloccato (Senza limiti future, navigazione illimitata)</option>
                    </select>
                    <span className="text-xs font-bold bg-slate-200/60 px-3 py-2 rounded-lg text-slate-700">
                      {maxFutureWeeks === -1 ? 'Senza limiti' : `+ ${maxFutureWeeks} sett.`}
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    I soci potranno navigare e prenotare solo le settimane sbloccate oltre a quella corrente. L'amministratore può navigare sempre senza alcuna restrizione.
                  </p>
                </div>

                {/* Configurazione Giorni Fissi Trattamenti Viso */}
                <div className="space-y-3 border-t border-slate-200/80 pt-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                        <span>🌸</span> Giorni Fissi Settimanali Trattamenti Viso
                      </h4>
                      <p className="text-[11px] text-slate-500 mt-0.5">
                        Scegli in quali giorni proporre in automatico i 3 turni (15:00, 17:00, 19:00).
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setStandardVisoDays(prev => prev.length === 0 ? [0, 2, 4] : [])}
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-xl border transition-colors cursor-pointer self-start sm:self-auto shrink-0 ${
                        standardVisoDays.length === 0
                          ? 'bg-amber-100 text-amber-900 border-amber-300 font-extrabold'
                          : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                      }`}
                    >
                      {standardVisoDays.length === 0 ? '✓ Solo Giorni Manuali (Nessun giorno fisso)' : 'Disattiva Giorni Fissi'}
                    </button>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {[
                      { idx: 0, label: 'Lunedì' },
                      { idx: 1, label: 'Martedì' },
                      { idx: 2, label: 'Mercoledì' },
                      { idx: 3, label: 'Giovedì' },
                      { idx: 4, label: 'Venerdì' },
                      { idx: 5, label: 'Sabato' },
                      { idx: 6, label: 'Domenica' }
                    ].map(day => {
                      const isChecked = standardVisoDays.includes(day.idx);
                      return (
                        <button
                          key={day.idx}
                          type="button"
                          onClick={() => {
                            setStandardVisoDays(prev =>
                              prev.includes(day.idx)
                                ? prev.filter(d => d !== day.idx)
                                : [...prev, day.idx].sort((a, b) => a - b)
                            );
                          }}
                          className={`p-2.5 rounded-xl border text-xs font-bold transition-all text-left flex items-center justify-between cursor-pointer ${
                            isChecked
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-300 ring-1 ring-emerald-500/20'
                              : 'bg-white text-slate-500 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <span>{day.label}</span>
                          <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${
                            isChecked ? 'bg-emerald-600 text-white font-extrabold' : 'border border-slate-300 text-transparent'
                          }`}>✓</span>
                        </button>
                      );
                    })}
                  </div>
                  <p className="text-[10px] text-slate-400 italic">
                    💡 Se deselezioni tutti i giorni, le settimane non avranno turni preimpostati e appariranno esclusivamente le date che aggiungerai tu con il pulsante &ldquo;Aggiungi Turni Multipli&rdquo;.
                  </p>
                </div>

                {/* Parametri Pagamento Quota */}
                <div className="space-y-3 border-t border-slate-100 pt-4 animate-fade-in">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <span>💳</span> Dettagli per il Pagamento della Quota (Bonifico Bancario)
                  </h4>
                  <p className="text-[11px] text-slate-400">
                    Configura la quota mensile predefinita, l'intestatario e l'IBAN per il pagamento dei soci.
                  </p>

                  {/* Scelta Primo Mese per i Nuovi Soci */}
                  <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 space-y-2.5">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                      <div>
                        <div className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                          <span>🎁</span> Regola Primo Mese per i Nuovi Soci
                        </div>
                        <div className="text-[11px] text-slate-500">
                          Stabilisci la regola predefinita per chi si registra al club: primo mese gratuito oppure quota da saldare fin da subito.
                        </div>
                      </div>
                      <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border self-start sm:self-auto shrink-0 ${
                        newFirstMonthFree 
                          ? 'bg-amber-50 text-amber-800 border-amber-300' 
                          : 'bg-emerald-50 text-emerald-800 border-emerald-300'
                      }`}>
                        {newFirstMonthFree ? '🎁 1° Mese Gratis (Omaggio)' : '💳 1° Mese da Pagare'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-0.5">
                      <button
                        type="button"
                        onClick={() => setNewFirstMonthFree(true)}
                        className={`p-3 rounded-lg border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                          newFirstMonthFree
                            ? 'bg-amber-50/90 border-amber-400 text-amber-950 ring-2 ring-amber-400/30 shadow-xs'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50/80'
                        }`}
                      >
                        <span className="text-2xl shrink-0 mt-0.5">🎁</span>
                        <div>
                          <div className="text-xs font-bold flex items-center gap-1.5">
                            Primo Mese GRATIS (Omaggio)
                            {newFirstMonthFree && <span className="text-[10px] bg-amber-200 text-amber-900 font-extrabold px-1.5 py-0.2 rounded">Attivo</span>}
                          </div>
                          <div className="text-[10px] text-slate-500 mt-1 leading-relaxed">
                            I nuovi soci non pagano la quota per il primo mese di registrazione. Dal mese successivo subentra il pagamento regolare.
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setNewFirstMonthFree(false)}
                        className={`p-3 rounded-lg border text-left transition-all cursor-pointer flex items-start gap-2.5 ${
                          !newFirstMonthFree
                            ? 'bg-emerald-50/90 border-emerald-400 text-emerald-950 ring-2 ring-emerald-400/30 shadow-xs'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50/80'
                        }`}
                      >
                        <span className="text-2xl shrink-0 mt-0.5">💳</span>
                        <div>
                          <div className="text-xs font-bold flex items-center gap-1.5">
                            Quota da PAGARE dal 1° Mese
                            {!newFirstMonthFree && <span className="text-[10px] bg-emerald-200 text-emerald-900 font-extrabold px-1.5 py-0.2 rounded">Attivo</span>}
                          </div>
                          <div className="text-[10px] text-slate-500 mt-1 leading-relaxed">
                            La quota mensile (€{newQuotaAmount || quotaAmount}) va versata anche per il 1° mese per poter inserire prenotazioni nel club.
                          </div>
                        </div>
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-500">Importo Quota Mensile Predefinita (€)</label>
                      <input
                        type="number"
                        min="1"
                        value={newQuotaAmount}
                        onChange={(e) => setNewQuotaAmount(e.target.value)}
                        className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-emerald-500 font-semibold text-slate-700"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-500">Intestatario IBAN</label>
                      <input
                        type="text"
                        value={newIbanHolder}
                        onChange={(e) => setNewIbanHolder(e.target.value)}
                        placeholder="Es: Lorenzo Wellness"
                        className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-emerald-500 font-semibold text-slate-700"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-bold text-slate-500">IBAN per Bonifico Bancario</label>
                    <input
                      type="text"
                      value={newIban}
                      onChange={(e) => setNewIban(e.target.value)}
                      placeholder="IT..."
                      className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 outline-none focus:ring-1 focus:ring-emerald-500 font-mono text-slate-700"
                    />
                  </div>
                </div>

                {/* Admin Password reset */}
                <div className="space-y-2 border-t border-slate-100 pt-4">
                  <label className="block text-xs font-bold text-slate-700">
                    Cambia Password di Gestione Amministrativa:
                  </label>
                  <input
                    type="password"
                    value={newAdminPasswordInput}
                    onChange={(e) => setNewAdminPasswordInput(e.target.value)}
                    placeholder="Lascia vuoto per non cambiarla"
                    className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3.5 py-2.5 outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                  <p className="text-[11px] text-slate-400">
                    Password corrente: <span className="font-mono text-slate-600 font-bold">{adminPassword}</span>. Se modificata, cambierà la password d'accesso a questa modalità.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={actionLoading}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs py-3 rounded-lg transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm shadow-emerald-600/10"
                >
                  <Check className="w-4 h-4" />
                  Salva Impostazioni Amministrative
                </button>
              </form>
            )}

            {/* Tab Content: 4. NOTIFICATIONS */}
            {adminMgmtTab === 'notifications' && (
              <div className="grid md:grid-cols-2 gap-6 animate-fade-in text-left">
                {/* Draft Composer */}
                <div className="space-y-4">
                  <div className="space-y-4 bg-slate-50/50 p-5 rounded-xl border border-slate-200/80">
                    <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-200/50 pb-2">
                      <span>📱</span> Prepara Comunicazione WhatsApp
                    </h3>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                        Destinatario Principale
                      </label>
                      <select
                        value={newNotificationRecipientId}
                        onChange={(e) => setNewNotificationRecipientId(e.target.value)}
                        className="w-full text-xs bg-white border border-slate-200 rounded-lg p-2.5 outline-none focus:ring-1 focus:ring-emerald-500 font-semibold text-slate-700"
                      >
                        <option value="all">📢 Tutti i Coach (Messaggio di Gruppo)</option>
                        {coaches.filter(c => !c.isAdmin).map(c => (
                          <option key={c.id} value={c.id}>👤 Solo a: {c.name}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                        Titolo Comunicazione
                      </label>
                      <input
                        type="text"
                        placeholder="Es. Sostituzione Orari Sabato / Chiusura Straordinaria"
                        value={newNotificationTitle}
                        onChange={(e) => setNewNotificationTitle(e.target.value)}
                        className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2.5 outline-none focus:ring-1 focus:ring-emerald-500 font-bold text-slate-800"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-bold text-slate-500 uppercase tracking-wide">
                        Testo Dettagliato
                      </label>
                      <textarea
                        rows={5}
                        placeholder="Inserisci il testo della comunicazione..."
                        value={newNotificationMessage}
                        onChange={(e) => setNewNotificationMessage(e.target.value)}
                        className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2.5 outline-none focus:ring-1 focus:ring-emerald-500 font-medium text-slate-700"
                      />
                    </div>

                    <div className="text-[10px] text-slate-400 bg-slate-100/50 p-2.5 rounded-lg leading-relaxed">
                      💡 <strong>Come Funziona:</strong> Compila i campi sopra. A destra vedrai la preview in tempo reale. Potrai inviare istantaneamente il messaggio sul gruppo WhatsApp dei Coach o nelle chat individuali.
                    </div>
                  </div>
                </div>

                {/* Dispatch & Preview Center */}
                <div className="space-y-4">
                  <div className="bg-slate-50/50 p-5 rounded-xl border border-slate-200/80 flex flex-col h-full">
                    <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5 border-b border-slate-200/50 pb-2 mb-3">
                      <span>👀</span> Preview e Invio Rapido
                    </h3>

                    {/* WhatsApp Bubble Preview */}
                    <div className="bg-slate-100 rounded-xl p-4 border border-slate-200 shadow-inner flex-1 flex flex-col justify-between min-h-[180px] max-h-[300px] overflow-y-auto mb-4 relative bg-[url('https://user-images.githubusercontent.com/15075759/145196467-3320539e-1090-4835-8ec0-22e6900da202.png')] bg-cover">
                      <div className="bg-[#dcf8c6] text-slate-800 rounded-lg p-3 text-xs shadow-xs max-w-[85%] self-end relative border border-[#c4e5a9]/50">
                        <span className="font-bold block text-[#075e54] text-[10px] uppercase tracking-wide mb-1">
                          Anteprima Messaggio
                        </span>
                        <p className="font-bold font-sans">📢 {newNotificationTitle || '(Inserisci un titolo...)'}</p>
                        <p className="whitespace-pre-line mt-1.5 leading-relaxed text-slate-700">
                          {newNotificationMessage || '(Inserisci il testo dettagliato...)'}
                        </p>
                        <span className="text-[8px] text-slate-400 block text-right mt-1.5">
                          {new Date().toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })} ✓✓
                        </span>
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="space-y-3">
                      {newNotificationRecipientId === 'all' ? (
                        <div className="space-y-3">
                          <a
                            href={getWhatsAppGroupLink(newNotificationTitle || '(Messaggio)', newNotificationMessage || '(Testo)')}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs py-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer text-center"
                          >
                            <span>👥</span> Invia sul gruppo WhatsApp
                          </a>

                          <div className="border-t border-slate-200 pt-3">
                            <span className="block text-[10px] font-black uppercase tracking-wide text-slate-400 mb-2">
                              Oppure invia ai singoli coach:
                            </span>
                            <div className="space-y-1.5 max-h-[160px] overflow-y-auto">
                              {coaches.filter(c => !c.isAdmin).length === 0 ? (
                                <span className="text-xs text-slate-400 italic">Nessun coach configurato.</span>
                              ) : (
                                coaches.filter(c => !c.isAdmin).map(c => {
                                  const link = c.phone ? getWhatsAppLink(c.phone, newNotificationTitle || '(Messaggio)', newNotificationMessage || '(Testo)') : '';
                                  return (
                                    <div key={c.id} className="flex items-center justify-between p-2 rounded-lg bg-white border border-slate-150 text-xs shadow-3xs">
                                      <span className="font-bold text-slate-700">{c.name}</span>
                                      {link ? (
                                        <a
                                          href={link}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          className="bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-extrabold text-[10px] px-3 py-1 rounded-md transition-all border border-emerald-200 flex items-center gap-1 cursor-pointer"
                                        >
                                          <span>💬</span> Invia
                                        </a>
                                      ) : (
                                        <span className="text-[10px] text-red-500 italic font-semibold">Senza telefono</span>
                                      )}
                                    </div>
                                  );
                                })
                              )}
                            </div>
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {(() => {
                            const selectedCoach = coaches.find(c => c.id === newNotificationRecipientId);
                            if (!selectedCoach) {
                              return <span className="text-xs text-slate-400 italic">Nessun destinatario selezionato.</span>;
                            }
                            const waLink = selectedCoach.phone ? getWhatsAppLink(selectedCoach.phone, newNotificationTitle || '(Messaggio)', newNotificationMessage || '(Testo)') : '';
                            return (
                              <div className="space-y-2">
                                {waLink ? (
                                  <a
                                    href={waLink}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs py-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer text-center"
                                  >
                                    <span>💬</span> Invia a {selectedCoach.name} su WhatsApp
                                  </a>
                                ) : (
                                  <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-xs text-red-700">
                                    ⚠️ Il coach <strong>{selectedCoach.name}</strong> non ha inserito un numero di cellulare nelle sue impostazioni.
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab Content: 5. CRONOLOGIA & MODIFICHE (ADMIN AUDIT LOG) */}
            {adminMgmtTab === 'logs' && (() => {
              const q = logSearchQuery.trim().toLowerCase();
              const filteredLogs = bookingLogs
                .filter(log => logActionFilter === 'all' || log.action === logActionFilter)
                .filter(log => logCoachFilter === 'all' || log.coachId === logCoachFilter)
                .filter(log => {
                  if (!q) return true;
                  const slotLabel = formatAuditSlotLabel(log.slotId).toLowerCase();
                  return (
                    log.guestName.toLowerCase().includes(q) ||
                    log.coachName.toLowerCase().includes(q) ||
                    log.actorName.toLowerCase().includes(q) ||
                    (log.details || '').toLowerCase().includes(q) ||
                    slotLabel.includes(q)
                  );
                })
                .sort((a, b) => logSortOrder === 'desc' ? b.timestamp - a.timestamp : a.timestamp - b.timestamp);

              const actionBadgeConfig = (action: BookingAuditLog['action']) => {
                switch (action) {
                  case 'created':
                    return { label: 'Aggiunto', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
                  case 'created_public':
                    return { label: 'Link Cliente', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
                  case 'updated':
                    return { label: 'Modificato', cls: 'bg-amber-50 text-amber-700 border-amber-200' };
                  case 'deleted':
                    return { label: 'Eliminato', cls: 'bg-red-50 text-red-700 border-red-200' };
                }
              };

              return (
                <div className="space-y-4 animate-fade-in">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-bold text-slate-800 flex items-center gap-1.5">
                        <History className="w-4 h-4 text-emerald-600" />
                        Registro Cronologico Prenotazioni &amp; Modifiche
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Tracciamento automatico (al secondo) di inserimenti, modifiche e cancellazioni. Vengono conservati gli ultimi 500 eventi.
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => setLogSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
                        className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-bold text-slate-700 flex items-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <ArrowUpDown className="w-3.5 h-3.5 text-slate-500" />
                        {logSortOrder === 'desc' ? 'Più recenti prima' : 'Più vecchi prima'}
                      </button>
                      <button
                        type="button"
                        onClick={() => fetchBookingLogs()}
                        disabled={isLoadingBookingLogs}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer transition-colors disabled:opacity-50"
                      >
                        <RotateCcw className={`w-3.5 h-3.5 ${isLoadingBookingLogs ? 'animate-spin' : ''}`} />
                        Aggiorna
                      </button>
                    </div>
                  </div>

                  {/* Filters Bar */}
                  <div className="bg-slate-50 border border-slate-200/80 rounded-xl p-3 space-y-3">
                    <div className="flex flex-wrap items-center gap-1.5">
                      {(
                        [
                          { id: 'all', label: 'Tutti' },
                          { id: 'created', label: 'Aggiunti' },
                          { id: 'created_public', label: 'Link Cliente' },
                          { id: 'updated', label: 'Modificati' },
                          { id: 'deleted', label: 'Eliminati' },
                        ] as const
                      ).map(item => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => setLogActionFilter(item.id)}
                          className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-all cursor-pointer ${
                            logActionFilter === item.id
                              ? 'bg-slate-800 text-white border-slate-800'
                              : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      <div className="relative">
                        <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          value={logSearchQuery}
                          onChange={(e) => setLogSearchQuery(e.target.value)}
                          placeholder="Cerca ospite, turno, coach o dettaglio..."
                          className="w-full text-xs bg-white border border-slate-200 rounded-lg pl-8 pr-3 py-2 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                        />
                      </div>
                      <select
                        value={logCoachFilter}
                        onChange={(e) => setLogCoachFilter(e.target.value)}
                        className="w-full text-xs bg-white border border-slate-200 rounded-lg px-3 py-2 font-semibold text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500"
                      >
                        <option value="all">Tutti i Coach ({coaches.length})</option>
                        {coaches.map(c => (
                          <option key={c.id} value={c.id}>Coach {c.name}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {bookingLogsError && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-semibold">
                      {bookingLogsError}
                    </div>
                  )}

                  {isLoadingBookingLogs ? (
                    <div className="py-10 text-center text-xs text-slate-500 font-semibold">
                      Caricamento registro modifiche...
                    </div>
                  ) : filteredLogs.length === 0 ? (
                    <div className="py-10 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50 space-y-2">
                      <p className="text-xs font-bold text-slate-600">
                        {bookingLogs.length > 0 ? 'Nessun evento corrisponde ai filtri attuali' : 'Nessuna operazione registrata'}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {bookingLogs.length > 0
                          ? 'Prova a rimuovere la ricerca o a selezionare "Tutti" nei filtri.'
                          : 'Le prenotazioni, modifiche ed eliminazioni appariranno automaticamente qui in ordine cronologico.'}
                      </p>
                      {bookingLogs.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            setLogActionFilter('all');
                            setLogCoachFilter('all');
                            setLogSearchQuery('');
                          }}
                          className="mt-1 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-900 text-white text-[11px] font-bold cursor-pointer transition-colors"
                        >
                          Reimposta filtri
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
                      <div className="text-[11px] font-bold text-slate-400">
                        Visualizzati {filteredLogs.length} di {bookingLogs.length} eventi registrati
                      </div>
                      {filteredLogs.map(log => {
                        const badge = actionBadgeConfig(log.action);
                        const ownerCoach = coaches.find(c => c.id === log.coachId);
                        const coachStyles = getCoachColorClasses(ownerCoach?.color || 'indigo');
                        return (
                          <div
                            key={log.id}
                            className="p-3 rounded-xl border border-slate-200/80 bg-white hover:border-slate-300 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-2.5"
                          >
                            <div className="space-y-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md border ${badge.cls}`}>
                                  {badge.label}
                                </span>
                                <span className="text-xs font-extrabold text-slate-900">
                                  {log.guestName}
                                </span>
                                <span className={`text-[10px] font-semibold px-1.5 py-0.5 rounded border ${coachStyles.bg} ${coachStyles.text} ${coachStyles.border}`}>
                                  Coach {log.coachName}
                                </span>
                                <span className="text-[10px] font-semibold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                                  {formatAuditSlotLabel(log.slotId)}
                                </span>
                              </div>
                              <div className="text-[11px] text-slate-600 flex flex-wrap items-center gap-x-3 gap-y-0.5">
                                <span>
                                  <strong className="text-slate-500 font-semibold">Eseguito da:</strong> {log.actorName}
                                </span>
                                {log.details && (
                                  <span className="text-slate-500">• {log.details}</span>
                                )}
                              </div>
                            </div>
                            <div className="text-left sm:text-right shrink-0">
                              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-slate-700 bg-slate-50 border border-slate-200 px-2 py-1 rounded-lg">
                                <Clock className="w-3 h-3 text-slate-400" />
                                {formatBookingTimeFull(log.timestamp)}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })()}
          </section>
        )}

        {/* Screen Tabs Switcher (iPadOS & Desktop segmented app bar — Phone uses native fixed bottom bar) */}
        <nav
          aria-label="Navigazione principale"
          className="hidden md:flex items-center gap-1.5 bg-white border border-slate-200/90 rounded-2xl p-1.5 shadow-xs"
        >
          <button
            type="button"
            onClick={() => setActiveTab('dashboard')}
            className={`flex-1 justify-center px-2.5 lg:px-4 py-2.5 rounded-xl text-xs lg:text-sm font-bold flex items-center gap-1.5 lg:gap-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'dashboard'
                ? 'bg-emerald-600 text-white shadow-xs font-extrabold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            <Home className="w-4 h-4 shrink-0" />
            <span>Dashboard</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('viso')}
            className={`flex-1 justify-center px-2.5 lg:px-4 py-2.5 rounded-xl text-xs lg:text-sm font-bold flex items-center gap-1.5 lg:gap-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'viso'
                ? 'bg-emerald-600 text-white shadow-xs font-extrabold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            <Sparkles className="w-4 h-4 shrink-0" />
            <span className="xl:hidden">Viso</span>
            <span className="hidden xl:inline">Trattamenti Viso</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('corpo')}
            className={`flex-1 justify-center px-2.5 lg:px-4 py-2.5 rounded-xl text-xs lg:text-sm font-bold flex items-center gap-1.5 lg:gap-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'corpo'
                ? 'bg-emerald-600 text-white shadow-xs font-extrabold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
            }`}
          >
            <Scale className="w-4 h-4 shrink-0" />
            <span className="xl:hidden">Corpo</span>
            <span className="hidden xl:inline">Valutazioni Corporee</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('shakeparty')}
            className={`flex-1 justify-center px-2.5 lg:px-4 py-2.5 rounded-xl text-xs lg:text-sm font-bold flex items-center gap-1.5 lg:gap-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'shakeparty'
                ? 'bg-purple-600 text-white shadow-xs font-extrabold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-purple-50/70'
            }`}
          >
            <PartyPopper className="w-4 h-4 shrink-0" />
            <span>Shake Party</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('hom')}
            className={`flex-1 justify-center px-2.5 lg:px-4 py-2.5 rounded-xl text-xs lg:text-sm font-bold flex items-center gap-1.5 lg:gap-2 transition-all cursor-pointer whitespace-nowrap ${
              activeTab === 'hom'
                ? 'bg-blue-600 text-white shadow-xs font-extrabold'
                : 'text-slate-600 hover:text-slate-900 hover:bg-blue-50/70'
            }`}
          >
            <Presentation className="w-4 h-4 shrink-0" />
            <span>HOM</span>
          </button>
          {isAdminMode && (
            <button
              type="button"
              onClick={() => setActiveTab('resoconto')}
              className={`flex-1 justify-center px-2.5 lg:px-4 py-2.5 rounded-xl text-xs lg:text-sm font-bold flex items-center gap-1.5 lg:gap-2 transition-all cursor-pointer whitespace-nowrap ${
                activeTab === 'resoconto'
                  ? 'bg-slate-900 text-white shadow-xs font-extrabold'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100/80'
              }`}
            >
              <BarChart3 className="w-4 h-4 shrink-0" />
              <span className="xl:hidden">Resoconto</span>
              <span className="hidden xl:inline">Resoconto Giornaliero</span>
            </button>
          )}
        </nav>

        {/* 2. Calendar Week Navigation & Controls Dashboard */}
        {(activeTab === 'viso' || activeTab === 'corpo' || activeTab === 'resoconto') && (
          <section className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4">
            
            {/* Week Nav */}
            <div className="flex items-center gap-2">
              <button
                onClick={handlePrevWeek}
                className="p-2 hover:bg-slate-100 rounded-xl border border-slate-200 text-slate-600 transition-colors"
                title="Settimana Precedente"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              
              <div className="text-center px-4">
                <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">PIANIFICAZIONE</span>
                <span className="font-display font-bold text-base text-slate-800">
                  Settimana del {selectedMonday && formatItalianDate(selectedMonday)}
                </span>
              </div>

              <button
                onClick={handleNextWeek}
                disabled={isNextWeekDisabled()}
                className={`p-2 rounded-xl border transition-all ${
                  isNextWeekDisabled()
                    ? 'bg-slate-50 border-slate-100 text-slate-300 cursor-not-allowed'
                    : 'hover:bg-slate-100 border-slate-200 text-slate-600 cursor-pointer'
                }`}
                title={isNextWeekDisabled() ? "Settimane successive bloccate dall'amministratore" : "Settimana Successiva"}
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              <button
                onClick={handleResetToCurrentWeek}
                className="text-xs text-emerald-600 hover:text-emerald-700 font-bold ml-2 underline px-1"
              >
                Oggi
              </button>
            </div>

            {/* Action buttons & Rules Explanations Toggle */}
            <div className="flex flex-wrap items-center gap-2">
              
              {activeTab === 'viso' ? (
                <>
                  {/* Priority explanation toggle */}
                  <button
                    onClick={() => setShowRulesExplanation(!showRulesExplanation)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                      showRulesExplanation 
                        ? 'bg-amber-50 text-amber-800 border border-amber-200' 
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-transparent'
                    }`}
                  >
                    <HelpCircle className="w-4 h-4 text-amber-500 animate-bounce" />
                    <span>Regole Priorità</span>
                  </button>

                  {/* Custom Slot (Flexible Turn) Adder — Admin or delegated coach */}
                  {canAddBookingSlots && (
                    <button
                      type="button"
                      onClick={() => {
                        setMultiSlotDate(selectedVisoDate || sortedDates[0] || getTodayDateStr());
                        setSelectedMultiTimes([]);
                        setShowMultiSlotModal(true);
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-sm shadow-emerald-600/10 flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Aggiungi Turni del Giorno (Multipli)
                    </button>
                  )}
                </>
              ) : activeTab === 'corpo' ? (
                <button
                  onClick={() => {
                    setCorpoTime('09:00');
                    setCorpoGuestName('');
                    setCorpoNotes('');
                    setShowCorpoBookingModal(true);
                  }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-sm shadow-emerald-600/10 flex items-center gap-1.5 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Prenota Valutazione Corporea
                </button>
              ) : null}

            </div>

          </section>
        )}

        {activeTab === 'dashboard' && (
          <div className="space-y-6 animate-fade-in">
            {/* 1. Benvenuto & Resoconto Personale */}
            <PersonalReport
              currentCoachId={currentCoachId}
              coaches={coaches}
              summaries={summaries}
              corpoBookings={corpoBookings}
              allBookings={allBookings}
              getCoachColorClasses={getCoachColorClasses}
            />

            {/* Operator earnings tracker under the welcome/active stats report */}
            {renderEarningsTracker(isAdminMode)}

            {/* Guida al Sistema della Coda (Consultabile on-demand per mantenere la dashboard pulita) */}
            <div className="bg-white border border-slate-200/80 rounded-3xl p-5 sm:p-6 shadow-xs transition-all space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-slate-900 text-emerald-400 flex items-center justify-center shrink-0 shadow-xs">
                    <Scale className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-display font-extrabold text-slate-800 text-base">Guida al Sistema della Coda & Priorità</h4>
                      <span className="bg-emerald-50 text-emerald-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                        Automatica
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Consulta le regole di assegnazione automatica dei 12 posti, quota prioritaria (4 posti) e scorrimento della riserva.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowQueueGuide(!showQueueGuide)}
                  className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all flex items-center gap-2 shrink-0 cursor-pointer shadow-xs hover:shadow-md"
                >
                  <HelpCircle className="w-4 h-4 text-emerald-400" />
                  <span>{showQueueGuide ? 'Nascondi Guida' : 'Consulta Guida della Coda'}</span>
                </button>
              </div>

              {showQueueGuide && (
                <div className="pt-4 border-t border-slate-100 animate-slide-down">
                  <section className="bg-slate-900 text-white rounded-2xl p-5 sm:p-7 space-y-6 shadow-xl relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
                    <div className="absolute bottom-0 left-0 w-48 h-48 bg-purple-500/10 rounded-full blur-2xl pointer-events-none" />

                    <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-800 pb-5">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-emerald-400 font-bold uppercase tracking-wider">GUIDA AL SISTEMA</span>
                          <span className="bg-emerald-950 text-emerald-400 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-900">Automatico</span>
                        </div>
                        <h3 className="font-display font-extrabold text-xl text-white mt-1">
                          La Coda Equilibrata di Riserva
                        </h3>
                      </div>
                      <div className="flex items-center gap-2 bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-700 text-xs text-slate-300">
                        <Scale className="w-4 h-4 text-emerald-400" />
                        <span>Priorità garantita per chi ha meno ospiti attivi</span>
                      </div>
                    </div>

                    <div className="grid md:grid-cols-3 gap-6 text-sm">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2 font-bold text-slate-200">
                          <span className="w-5 h-5 bg-slate-800 rounded-full flex items-center justify-center text-xs text-emerald-400 font-mono">1</span>
                          <span>Quota Prioritaria</span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          Tutti i coach possono prenotare ospiti. I primi <strong>4 ospiti</strong> inseriti da ciascun coach hanno lo status prioritario di prenotazione, se ci sono ancora delle postazioni libere nel club.
                        </p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2 font-bold text-slate-200">
                          <span className="w-5 h-5 bg-slate-800 rounded-full flex items-center justify-center text-xs text-emerald-400 font-mono">2</span>
                          <span>Attivazione Riserva</span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          Quando il turno raggiunge le 12 postazioni, i successivi ospiti inseriti finiscono in lista d&apos;attesa. Ma se un coach che ha pochi ospiti ne inserisce uno, questo passa automaticamente davanti!
                        </p>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center gap-2 font-bold text-slate-200">
                          <span className="w-5 h-5 bg-slate-800 rounded-full flex items-center justify-center text-xs text-emerald-400 font-mono">3</span>
                          <span>Assegnazione Dinamica</span>
                        </div>
                        <p className="text-xs text-slate-400 leading-relaxed">
                          Se elimini un ospite, la coda si riordina da sola. Un ospite in lista d&apos;attesa del coach con meno clientela verrà immediatamente confermato per riempire il posto vuoto!
                        </p>
                      </div>
                    </div>

                    {/* Demonstration Diagram */}
                    <div className="bg-slate-950/80 p-4 rounded-2xl border border-slate-800 space-y-3">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block text-center">Simulazione Grafica dell&apos;Assegnazione</span>
                      
                      <div className="flex flex-col md:flex-row items-stretch justify-around gap-4 text-xs">
                        <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex-1 space-y-2">
                          <span className="font-bold text-slate-300 block text-center border-b border-slate-800 pb-1.5">Coach Lorenzo (4 ospiti)</span>
                          <div className="space-y-1">
                            <div className="flex justify-between bg-emerald-950/40 border border-emerald-900/50 p-1 px-2 rounded text-[11px]">
                              <span className="text-emerald-400 font-bold">1° - 4° Ospite</span>
                              <span className="text-emerald-500">Confermati ✓</span>
                            </div>
                            <div className="flex justify-between bg-amber-950/40 border border-amber-900/50 p-1 px-2 rounded text-[11px]">
                              <span className="text-amber-400 font-bold">5° Ospite</span>
                              <span className="text-amber-500">In Riserva ⏱</span>
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center justify-center font-bold text-emerald-400 py-2">
                          <span>⚡️</span>
                        </div>

                        <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex-1 space-y-2">
                          <span className="font-bold text-slate-300 block text-center border-b border-slate-800 pb-1.5">Coach Anna (2 ospiti)</span>
                          <div className="space-y-1">
                            <div className="flex justify-between bg-emerald-950/40 border border-emerald-900/50 p-1 px-2 rounded text-[11px]">
                              <span className="text-emerald-400 font-bold">1° e 2° Ospite</span>
                              <span className="text-emerald-500">Confermati ✓</span>
                            </div>
                            <div className="flex justify-between bg-emerald-950/40 border border-emerald-900/50 p-1 px-2 rounded text-[11px]">
                              <span className="text-emerald-300 font-bold">3° Ospite (Nuovo)</span>
                              <span className="text-emerald-400 font-bold">Salta la coda! ✓</span>
                            </div>
                          </div>
                        </div>

                        <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex-1 flex flex-col justify-center text-center space-y-1">
                          <span className="font-bold text-emerald-400">Esito Automatico:</span>
                          <p className="text-[11px] text-slate-300 leading-normal">
                            Il 3° ospite di Anna viene inserito direttamente nel club occupando un posto, mentre il 5° di Lorenzo aspetta in riserva perché Lorenzo ha già 4 ospiti attivi.
                          </p>
                        </div>
                      </div>
                    </div>
                  </section>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 3. Priority Algorithm Explanation Box */}
        {activeTab === 'viso' && showRulesExplanation && (
          <section className="bg-amber-50/50 border border-amber-200 rounded-2xl p-5 shadow-xs space-y-3 animate-slide-down">
            <h3 className="font-display font-bold text-amber-900 text-sm flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-600" />
              Algoritmo Automatico di Assegnazione Posti & Riserve (Coda)
            </h3>
            <p className="text-xs text-amber-800 leading-relaxed">
              Il club mette a disposizione un massimo di <strong>12 postazioni</strong> per ogni fascia oraria di trattamento.
              Per garantire un'assegnazione equa a tutti i coach, l'applicazione applica in tempo reale queste regole:
            </p>
            <ul className="text-xs text-amber-800 space-y-1.5 list-disc pl-5">
              <li>
                <strong>Soglia Coach (4 Ospiti):</strong> Ogni coach ha diritto a registrare fino a 4 ospiti prioritari per turno. Dal 5° ospite in poi, vengono catalogati automaticamente come &quot;Riserva&quot; (Coda).
              </li>
              <li>
                <strong>Ribilanciamento Automatico:</strong> Se un turno è pieno (12 persone registrate), ma un coach ha meno di 4 ospiti confermati, i suoi ospiti in coda saltano automaticamente la fila, prendendo la priorità rispetto ai quinti o sesti ospiti di coach che hanno già saturato la loro soglia di 4.
              </li>
              <li>
                <strong>Esempio Pratico:</strong> Se Lorenzo ha 4 ospiti confermati e 1 in riserva, e Anna ha solo 2 ospiti registrati, il 3° ospite inserito da Anna passerà <strong>automaticamente in cima</strong>, diventando confermato e mandando in riserva il 5° ospite di Lorenzo, perché Anna non ha ancora raggiunto la quota di 4 ospiti.
              </li>
              <li>
                <strong>Trasparenza Totale:</strong> Non serve spostare nessuno manualmente. Basta aggiungere o rimuovere ospiti: l'app ricalcola all'istante l'ordine di entrata e la coda in base alle prenotazioni inserite!
              </li>
            </ul>
          </section>
        )}

        {activeTab === 'viso' && (
          <>
            {/* 4. Treatment Info Section */}
            <section className="bg-white border border-slate-200 rounded-2xl p-4 shadow-xs flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider flex items-center gap-1">
                  <SlidersHorizontal className="w-3.5 h-3.5" /> Trattamento Selezionato:
                </span>
                <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-3 py-1 rounded-xl border border-emerald-100 flex items-center gap-1.5">
                  <span>🌸</span> Trattamenti Viso (12 postazioni per fascia)
                </span>
              </div>
            </section>

            {/* 5. Calendar Dynamic Scheduler */}
            {isLoading ? (
              <div className="bg-white border border-slate-200 rounded-3xl p-12 shadow-xs text-center space-y-4">
                <div className="inline-block w-12 h-12 border-4 border-slate-200 border-t-emerald-600 rounded-full animate-spin"></div>
                <p className="text-sm font-medium text-slate-500">Recupero del calendario del club in corso...</p>
              </div>
            ) : sortedDates.length === 0 ? (
              <div className="bg-white border border-slate-200 rounded-3xl p-12 shadow-xs text-center space-y-4">
                <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto border border-slate-200">
                  <Calendar className="w-8 h-8 text-slate-400" />
                </div>
                <h3 className="font-display font-bold text-slate-700 text-lg">Nessun turno programmato</h3>
                <p className="text-sm text-slate-500 max-w-md mx-auto">
                  Non ci sono turni programmati per la settimana selezionata.{canAddBookingSlots && ' Clicca su "Aggiungi Turni Multipli" per aggiungerne uno personalizzato!'}
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* 5. Clean, Orderly & Collected Day Selection Bar */}
                <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs space-y-4">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div>
                      <h3 className="font-display font-extrabold text-slate-900 text-base flex items-center gap-2">
                        <Calendar className="w-5 h-5 text-emerald-600" />
                        Scelta del Giorno per i Trattamenti Viso
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">
                        Seleziona un giorno per vedere gli orari, le prenotazioni e la disponibilità delle 12 postazioni.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
                      {canAddBookingSlots && (
                        <button
                          type="button"
                          onClick={() => {
                            const defaultDay = selectedVisoDate && visoVisibleDates.includes(selectedVisoDate)
                              ? selectedVisoDate
                              : (visoVisibleDates.find(d => d >= todayLocalStr) || visoVisibleDates[0] || todayLocalStr);
                            setMultiSlotDate(defaultDay);
                            setSelectedMultiTimes([]);
                            setShowMultiSlotModal(true);
                          }}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-3.5 py-2 rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" /> Aggiungi Turni Multipli
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setVisoViewMode(prev => prev === 'single' ? 'all' : 'single')}
                        className={`text-xs font-bold px-3 py-2 rounded-xl border transition-all cursor-pointer ${
                          visoViewMode === 'all'
                            ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                            : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                        }`}
                      >
                        {visoViewMode === 'all' ? 'Mostra Solo Giorno Selezionato' : 'Mostra Tutti i Giorni'}
                      </button>
                      {pastDatesInWeek.length > 0 && (
                        <button
                          type="button"
                          onClick={() => setShowPastVisoDates(prev => !prev)}
                          className={`text-xs font-bold px-3 py-2 rounded-xl border transition-all cursor-pointer flex items-center gap-1.5 ${
                            showPastVisoDates
                              ? 'bg-amber-50 text-amber-900 border-amber-300'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                          title={showPastVisoDates ? "Nascondi le date già trascorse" : "Mostra le date già trascorse di questa settimana"}
                        >
                          {showPastVisoDates ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5 text-amber-700" />
                              <span>Nascondi {pastDatesInWeek.length} {pastDatesInWeek.length === 1 ? 'data passata' : 'date passate'}</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5 text-slate-400" />
                              <span>Mostra {pastDatesInWeek.length} {pastDatesInWeek.length === 1 ? 'data passata' : 'date passate'}</span>
                            </>
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Days list: ordered & collected compact cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2.5">
                    {visoVisibleDates.length === 0 ? (
                      <div className="col-span-full py-8 px-4 text-center bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
                        <span className="text-2xl block mb-2">🗓️</span>
                        <p className="text-xs font-bold text-slate-700">Tutti i turni previsti per questa settimana sono già trascorsi.</p>
                        <p className="text-[11px] text-slate-400 mt-1">Per visualizzare l&apos;archivio delle giornate passate, clicca su &ldquo;Mostra date passate&rdquo; in alto, oppure naviga alla settimana successiva.</p>
                        {pastDatesInWeek.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setShowPastVisoDates(true)}
                            className="mt-3 text-xs font-bold text-emerald-700 hover:text-emerald-800 bg-white border border-emerald-200 px-3 py-1.5 rounded-xl cursor-pointer shadow-3xs"
                          >
                            Mostra {pastDatesInWeek.length} {pastDatesInWeek.length === 1 ? 'giornata passata' : 'giornate passate'}
                          </button>
                        )}
                      </div>
                    ) : (
                      visoVisibleDates.map((dateStr) => {
                      const dayName = getItalianDayName(dateStr);
                      const isToday = dateStr === todayLocalStr;
                      const isPast = dateStr < todayLocalStr;
                      const defaultActiveDate = visoVisibleDates.find(d => d >= todayLocalStr) || visoVisibleDates[visoVisibleDates.length - 1] || visoVisibleDates[0];
                      const isSelected = visoViewMode === 'single' && (selectedVisoDate === dateStr || (!visoVisibleDates.includes(selectedVisoDate) && defaultActiveDate === dateStr));
                      const daySlots = groupedSlots[dateStr] || [];
                      const totalDayBookings = daySlots.reduce((acc, s) => acc + s.confirmedCount, 0);
                      const totalDayCapacity = daySlots.length * 12;
                      const fissiCount = daySlots.filter(s => (s.slotType || 'fisso') === 'fisso').length;
                      const extraCount = daySlots.filter(s => s.slotType === 'extra').length;

                      return (
                        <button
                          key={dateStr}
                          type="button"
                          onClick={() => {
                            setSelectedVisoDate(dateStr);
                            setVisoViewMode('single');
                          }}
                          className={`p-3.5 rounded-2xl border text-left transition-all duration-200 flex flex-col justify-between gap-2.5 cursor-pointer relative overflow-hidden ${
                            isSelected
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-md ring-2 ring-emerald-500/20 scale-[1.02]'
                              : isPast
                              ? 'bg-slate-50/70 hover:bg-slate-100 text-slate-700 border-slate-200 opacity-90'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200 hover:border-slate-300'
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between mb-0.5">
                              <span className={`text-[10px] font-black uppercase tracking-wider block ${isSelected ? 'text-emerald-100' : 'text-slate-400'}`}>
                                {dayName}
                              </span>
                              {isToday ? (
                                <span className={`text-[9px] font-extrabold uppercase px-1.5 py-0.5 rounded-full ${
                                  isSelected ? 'bg-white text-emerald-700' : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                                }`}>
                                  Oggi
                                </span>
                              ) : isPast ? (
                                <span className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded-full ${
                                  isSelected ? 'bg-white/20 text-white' : 'bg-slate-200/80 text-slate-500'
                                }`}>
                                  Passato
                                </span>
                              ) : null}
                            </div>
                            <span className="font-display font-extrabold text-base leading-tight block mt-0.5">
                              {formatItalianDate(dateStr)}
                            </span>
                          </div>

                          <div className="space-y-1">
                            <div className="flex items-center justify-between text-[11px] font-semibold">
                              <span className={`flex items-center gap-1 ${isSelected ? 'text-emerald-50' : 'text-slate-600'}`}>
                                <Clock className="w-3 h-3" />
                                {daySlots.length} {daySlots.length === 1 ? 'turno' : 'turni'}
                              </span>
                              <span className={`text-[10px] font-mono font-bold ${isSelected ? 'text-emerald-200' : 'text-slate-400'}`}>
                                {totalDayBookings}/{totalDayCapacity}
                              </span>
                            </div>

                            {daySlots.length > 0 && (
                              <div className="flex items-center gap-1 text-[9px] font-bold">
                                {fissiCount > 0 && (
                                  <span className={`px-1 rounded ${isSelected ? 'bg-emerald-700/60 text-emerald-100' : 'bg-slate-200/70 text-slate-600'}`}>
                                    {fissiCount} fissi
                                  </span>
                                )}
                                {extraCount > 0 && (
                                  <span className={`px-1 rounded ${isSelected ? 'bg-amber-400/30 text-amber-100' : 'bg-amber-100 text-amber-700'}`}>
                                    {extraCount} extra
                                  </span>
                                )}
                              </div>
                            )}
                          </div>
                        </button>
                      );
                    })
                  )}
                  </div>
                </div>

                {/* Day's Slots View */}
                {(() => {
                  const defaultActiveDate = visoVisibleDates.find(d => d >= todayLocalStr) || visoVisibleDates[visoVisibleDates.length - 1] || visoVisibleDates[0];
                  const activeDayDate = (selectedVisoDate && visoVisibleDates.includes(selectedVisoDate))
                    ? selectedVisoDate
                    : defaultActiveDate;
                  const datesToRender = visoViewMode === 'single' && activeDayDate
                    ? [activeDayDate]
                    : visoVisibleDates;

                  return datesToRender.map(dateStr => {
                    const daySlots = groupedSlots[dateStr] || [];
                    const dayIdxInWeek = weekDates.indexOf(dateStr);
                    const isStandardDay = dayIdxInWeek >= 0 ? standardVisoDays.includes(dayIdxInWeek) : ['Lunedì', 'Mercoledì', 'Venerdì'].includes(getItalianDayName(dateStr));
                    const fissiCount = daySlots.filter(s => (s.slotType || 'fisso') === 'fisso').length;
                    const extraCount = daySlots.filter(s => s.slotType === 'extra').length;

                    return (
                      <div key={dateStr} className="space-y-4 animate-fade-in">
                        
                        {/* Day Header Banner */}
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white border border-slate-200 rounded-2xl p-4 shadow-2xs">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 font-extrabold text-base">
                              🌸
                            </div>
                            <div>
                              <div className="flex items-center gap-2">
                                <h3 className="font-display font-extrabold text-lg text-slate-900">
                                  {getItalianDayName(dateStr)} {formatItalianDate(dateStr)}
                                </h3>
                                {!isStandardDay && (
                                  <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-amber-200">
                                    Turno straordinario
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-slate-500">
                                {daySlots.length} {daySlots.length === 1 ? 'orario disponibile' : 'orari disponibili'} ({fissiCount} {fissiCount === 1 ? 'turno fisso' : 'turni fissi'}, {extraCount} extra) • Limite di 12 postazioni per turno
                              </p>
                            </div>
                          </div>

                          {canAddBookingSlots && (
                            <div className="flex items-center gap-2 flex-wrap self-start sm:self-auto">
                              <button
                                type="button"
                                onClick={() => {
                                  setMultiSlotDate(dateStr);
                                  setSelectedMultiTimes([]);
                                  setShowMultiSlotModal(true);
                                }}
                                className="text-xs font-bold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 px-3 py-2 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" /> Aggiungi turni per {getItalianDayName(dateStr)}
                              </button>
                              {isAdminMode && (
                                <button
                                  type="button"
                                  onClick={() => handleDeleteWholeDay(dateStr)}
                                  className="text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 px-3 py-2 rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                                  title={`Elimina tutti i turni di ${getItalianDayName(dateStr)}`}
                                >
                                  <Trash2 className="w-3.5 h-3.5" /> Rimuovi Giornata
                                </button>
                              )}
                            </div>
                          )}
                        </div>

                        {/* Day's Slots Grid */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {daySlots.map(slot => {
                          const displayBookings = slot.bookings;

                          const isFull = slot.confirmedCount >= 12;
                          const isFisso = (slot.slotType || (slot.isCustom ? 'extra' : 'fisso')) === 'fisso';
                          const treatmentLabel = slot.treatmentType === 'viso' ? 'Trattamento Viso' : 'Valutazione Corporea';
                          const treatmentEmoji = slot.treatmentType === 'viso' ? '🌸' : '⚖️';
                          
                          return (
                            <div 
                              id={`slot-card-${slot.slotId}`}
                              key={slot.slotId}
                              className={`bg-white border rounded-2xl p-5 shadow-xs hover:shadow-md transition-all duration-300 flex flex-col justify-between space-y-4 ${
                                isFull ? 'border-amber-200 ring-2 ring-amber-500/5' : 'border-slate-200/80'
                              }`}
                            >
                              
                              {/* Slot Header */}
                              <div>
                                <div className="flex items-center justify-between mb-2">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-xs text-slate-500 font-semibold uppercase tracking-wider">
                                      {treatmentEmoji} {treatmentLabel}
                                    </span>
                                    {/* Fisso / Extra Badge */}
                                    <span 
                                      className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full border flex items-center gap-1 ${
                                        isFisso
                                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                                          : 'bg-amber-50 text-amber-700 border-amber-200'
                                      }`}
                                      title={isFisso ? 'Turno Fisso ordinario' : 'Turno Straordinario Extra'}
                                    >
                                      {isFisso ? '📌 Fisso' : '⭐ Extra'}
                                    </span>
                                    {slotRestrictions[slot.slotId] && slotRestrictions[slot.slotId].length > 0 && (
                                      <span 
                                        className="bg-amber-50 text-amber-700 text-[10px] font-bold px-1.5 py-0.5 rounded border border-amber-200 flex items-center gap-0.5 cursor-help"
                                        title={`Visibilità limitata a: ${slotRestrictions[slot.slotId].map(id => coaches.find(c => c.id === id)?.name || id).join(', ')}`}
                                      >
                                        <Lock className="w-2.5 h-2.5" /> Riservato
                                      </span>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-1.5">
                                    {isAdminMode && (
                                      <>
                                        <button
                                          type="button"
                                          onClick={() => openSlotChronologyModal(slot)}
                                          className="p-1 rounded-md bg-indigo-50 text-indigo-700 hover:bg-indigo-100 transition-colors cursor-pointer flex items-center gap-1 px-1.5 text-[10px] font-bold border border-indigo-200/70"
                                          title="Ordine cronologico di inserimento e storico modifiche di questo turno (Solo Admin)"
                                        >
                                          <ListOrdered className="w-3 h-3" />
                                          <span className="hidden sm:inline">Ordine</span>
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleToggleSlotType(slot.slotId, slot.slotType || (slot.isCustom ? 'extra' : 'fisso'))}
                                          className="text-[10px] font-bold text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-1.5 py-0.5 rounded transition-colors cursor-pointer"
                                          title="Cambia tipologia turno tra Fisso ed Extra"
                                        >
                                          {isFisso ? 'Rendi Extra' : 'Rendi Fisso'}
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => setShowSlotRestrictionModal(slot)}
                                          className={`p-1 rounded-md transition-all cursor-pointer ${
                                            slotRestrictions[slot.slotId] && slotRestrictions[slot.slotId].length > 0
                                              ? 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                                              : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                          }`}
                                          title="Modifica visibilità turno (Solo Admin)"
                                        >
                                          <Shield className="w-3 h-3" />
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => handleDeleteCustomSlot(slot.slotId, `${getItalianDayName(slot.date)} alle ${slot.time}`)}
                                          className="p-1 hover:bg-red-50 text-slate-400 hover:text-red-500 rounded transition-colors cursor-pointer"
                                          title="Elimina o disattiva questo turno"
                                        >
                                          <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                      </>
                                    )}
                                    <span className="bg-slate-100 text-slate-700 text-xs font-bold px-2 py-1 rounded-md flex items-center gap-1">
                                      <Clock className="w-3 h-3 text-slate-500" />
                                      {slot.time}
                                    </span>
                                  </div>
                                </div>

                                {/* Capacity status meter */}
                                <div className="space-y-1.5 mt-3">
                                  <div className="flex justify-between text-xs font-medium">
                                    <span className={`${isFull ? 'text-amber-600 font-bold' : 'text-slate-600'}`}>
                                      {isFull ? 'Turno al Completo (12 Postazioni)' : 'Postazioni Disponibili'}
                                    </span>
                                    <span className="font-bold text-slate-800">
                                      {slot.confirmedCount} / 12 confermati
                                      {slot.reserveCount > 0 && ` (+${slot.reserveCount} riserve)`}
                                    </span>
                                  </div>
                                  
                                  {/* Sleek multi-color Progress Bar */}
                                  <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
                                    {/* Confirmed spots proportion */}
                                    <div 
                                      className={`h-full transition-all duration-500 ${isFull ? 'bg-amber-500' : 'bg-emerald-500'}`} 
                                      style={{ width: `${Math.min(100, (slot.confirmedCount / 12) * 100)}%` }}
                                    />
                                    {/* Waitlist proportion */}
                                    {slot.reserveCount > 0 && (
                                      <div 
                                        className="h-full bg-slate-400 transition-all duration-500" 
                                        style={{ width: `${Math.min(100, (slot.reserveCount / 12) * 100)}%` }}
                                      />
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* Slot Guest list */}
                              <div className="flex-1 space-y-2 py-2">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">
                                  ELENCO PRENOTATI ({displayBookings.length})
                                </span>
                                
                                {displayBookings.length === 0 ? (
                                  <p className="text-xs text-slate-400 italic py-3 text-center border border-dashed border-slate-200 rounded-xl">
                                    Nessun ospite prenotato per questo turno.
                                  </p>
                                ) : (
                                  <div className="space-y-1.5 max-h-72 overflow-y-auto pr-1">
                                    {/* 1. Confirmed bookings list mapped to their stations (Postazioni 1-12) */}
                                    {(() => {
                                      const rawConfirmed = slot.bookings.filter(b => b.status === 'confermato');
                                      const confirmedList = getOrderedBookingsWithPairs(rawConfirmed);

                                      return (
                                        <div className="space-y-1">
                                          {Array.from({ length: 12 }).map((_, i) => {
                                            const postNum = i + 1;
                                            const booking = confirmedList[i];

                                            if (!booking) {
                                              return (
                                                <div 
                                                  key={`post-${postNum}`}
                                                  className="p-1.5 px-2.5 rounded-lg border border-dashed border-slate-200/60 bg-slate-50/20 flex items-center justify-between text-[11px] text-slate-400"
                                                >
                                                  <div className="flex items-center gap-2">
                                                    <span className="font-mono font-bold bg-slate-100 text-slate-500 rounded px-1.5 py-0.5 text-[9px] min-w-[20px] text-center">
                                                      {postNum}
                                                    </span>
                                                    <span className="italic text-slate-400/80">Postazione Libera</span>
                                                  </div>
                                                </div>
                                              );
                                            }

                                            const guestCoach = coaches.find(c => c.id === booking.coachId);
                                            const coachStyles = getCoachColorClasses(guestCoach?.color || 'indigo');

                                            // Determine companion guest if booked together
                                            const companion = confirmedList.find(other => 
                                              other.id !== booking.id && (
                                                (booking.groupId && other.groupId === booking.groupId) ||
                                                (booking.pairGuestName && other.guestName.trim().toLowerCase() === booking.pairGuestName.trim().toLowerCase()) ||
                                                (other.pairGuestName && booking.guestName.trim().toLowerCase() === other.pairGuestName.trim().toLowerCase()) ||
                                                (Boolean(booking.notes?.toLowerCase().includes('insieme a') && booking.notes?.toLowerCase().includes(other.guestName.toLowerCase())))
                                              )
                                            );
                                            const companionName = booking.pairGuestName || companion?.guestName;

                                            return (
                                              <div 
                                                key={booking.id}
                                                className={`p-2 rounded-xl border bg-white flex items-center justify-between gap-2 shadow-2xs hover:border-slate-200/85 transition-all ${
                                                  companionName 
                                                    ? 'border-l-[3.5px] border-l-emerald-500 border-slate-200/90 bg-emerald-50/15' 
                                                    : 'border-slate-100'
                                                }`}
                                              >
                                                <div className="flex-1 min-w-0 flex items-center gap-2.5">
                                                  {/* Postazione Number Badge */}
                                                  <span className={`font-mono font-extrabold text-white rounded px-2 py-0.5 text-[10px] min-w-[24px] text-center shrink-0 ${coachStyles.solid}`}>
                                                    {postNum}
                                                  </span>
                                                  
                                                  <div className="flex-1 min-w-0">
                                                    {editingBookingId === booking.id ? (
                                                      <div className="flex items-center gap-1.5 py-0.5 max-w-sm">
                                                        <input
                                                          type="text"
                                                          value={editingGuestName}
                                                          onChange={(e) => setEditingGuestName(e.target.value)}
                                                          className="text-xs font-bold text-slate-800 px-1.5 py-0.5 border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-emerald-500 w-full bg-white"
                                                          autoFocus
                                                          onKeyDown={(e) => {
                                                            if (e.key === 'Enter') handleSaveBookingName(booking.id, booking.coachId);
                                                            if (e.key === 'Escape') { setEditingBookingId(null); setEditingGuestName(''); }
                                                          }}
                                                        />
                                                        <button
                                                          onClick={() => handleSaveBookingName(booking.id, booking.coachId)}
                                                          className="text-emerald-600 hover:text-emerald-700 p-1 rounded hover:bg-slate-100 shrink-0"
                                                          title="Salva"
                                                        >
                                                          <Check className="w-3.5 h-3.5" />
                                                        </button>
                                                        <button
                                                          onClick={() => { setEditingBookingId(null); setEditingGuestName(''); }}
                                                          className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-100 shrink-0"
                                                          title="Annulla"
                                                        >
                                                          <X className="w-3.5 h-3.5" />
                                                        </button>
                                                      </div>
                                                    ) : (
                                                      <div className="flex items-center gap-1.5 flex-wrap">
                                                        <span className="text-xs font-bold text-slate-800 truncate block">
                                                          {booking.guestName}
                                                        </span>
                                                        {companionName && (
                                                          <span 
                                                            className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-md bg-emerald-100/90 text-emerald-800 border border-emerald-300/80 font-bold text-[9px] shadow-3xs"
                                                            title={`Prenotato insieme a ${companionName}`}
                                                          >
                                                            <Users className="w-2.5 h-2.5 text-emerald-700 shrink-0" />
                                                            <span>Insieme a {companionName}</span>
                                                          </span>
                                                        )}
                                                        {(booking.coachId === currentCoachId || isAdminMode) && (
                                                          <button
                                                            onClick={() => {
                                                              setEditingBookingId(booking.id);
                                                              setEditingGuestName(booking.guestName);
                                                            }}
                                                            className="text-slate-400 hover:text-slate-600 p-0.5 rounded transition-colors"
                                                            title="Modifica nome ospite"
                                                          >
                                                            <Pencil className="w-2.5 h-2.5" />
                                                          </button>
                                                        )}
                                                      </div>
                                                    )}

                                                    <div className="flex items-center gap-1.5 mt-0.5 text-[9px] text-slate-500 flex-wrap">
                                                      <span className={`px-1.5 py-0.2 rounded-xs font-semibold border ${coachStyles.bg} ${coachStyles.text} ${coachStyles.border}`}>
                                                        Coach {guestCoach?.name || 'Sconosciuto'}
                                                      </span>
                                                      <span className="text-slate-400">
                                                        Ospite #{booking.coachIndex + 1}
                                                      </span>
                                                      {isAdminMode && booking.timestamp && (
                                                        <span
                                                          className="inline-flex items-center gap-0.5 font-mono text-[9px] text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded border border-slate-200/80"
                                                          title={`Inserito il ${formatBookingTimeFull(booking.timestamp)}`}
                                                        >
                                                          <Clock className="w-2.5 h-2.5 text-slate-400" />
                                                          {formatBookingTimeShort(booking.timestamp)}
                                                        </span>
                                                      )}
                                                    </div>
                                                  </div>
                                                </div>

                                                {/* Deletion icon */}
                                                {(booking.coachId === currentCoachId || isAdminMode) && editingBookingId !== booking.id && (
                                                  <button
                                                    type="button"
                                                    onClick={() => handleDeleteBooking(booking.id, booking.guestName, booking.coachId)}
                                                    className="text-slate-400 hover:text-red-500 p-1 rounded-md hover:bg-slate-100 transition-colors shrink-0"
                                                    title="Elimina Prenotazione"
                                                  >
                                                    <Trash2 className="w-3.5 h-3.5" />
                                                  </button>
                                                )}
                                              </div>
                                            );
                                          })}
                                        </div>
                                      );
                                    })()}

                                    {/* 2. Waitlist/Reserves section if any */}
                              {(() => {
                                const rawReserves = slot.bookings.filter(b => b.status === 'riserva');
                                const reserves = getOrderedBookingsWithPairs(rawReserves);

                                if (reserves.length === 0) return null;

                                return (
                                  <div className="mt-3 pt-2.5 border-t border-slate-100 space-y-1.5">
                                    <div className="flex items-center justify-between">
                                      <span className="text-[9px] font-extrabold text-amber-700 bg-amber-50 border border-amber-100 rounded px-1.5 py-0.5 uppercase tracking-wider inline-block">
                                        ⚠️ LISTA D&apos;ATTESA (RISERVE)
                                      </span>
                                      <span className="text-[9px] font-bold text-amber-600">
                                        {reserves.length} in attesa
                                      </span>
                                    </div>
                                    <div className="space-y-1">
                                      {reserves.map((booking) => {
                                        const guestCoach = coaches.find(c => c.id === booking.coachId);
                                        const coachStyles = getCoachColorClasses(guestCoach?.color || 'indigo');

                                        const companion = reserves.find(other => 
                                          other.id !== booking.id && (
                                            (booking.groupId && other.groupId === booking.groupId) ||
                                            (booking.pairGuestName && other.guestName.trim().toLowerCase() === booking.pairGuestName.trim().toLowerCase()) ||
                                            (other.pairGuestName && booking.guestName.trim().toLowerCase() === other.pairGuestName.trim().toLowerCase())
                                          )
                                        );
                                        const companionName = booking.pairGuestName || companion?.guestName;

                                        return (
                                          <div 
                                            key={booking.id}
                                            className={`p-2 rounded-xl border flex items-center justify-between gap-2 transition-all ${
                                              companionName 
                                                ? 'border-l-[3.5px] border-l-amber-500 border-amber-200 bg-amber-50/25' 
                                                : 'border-amber-100/50 bg-amber-50/10'
                                            }`}
                                          >
                                            <div className="flex-1 min-w-0">
                                              {editingBookingId === booking.id ? (
                                                <div className="flex items-center gap-1.5 py-0.5 max-w-sm">
                                                  <input
                                                    type="text"
                                                    value={editingGuestName}
                                                    onChange={(e) => setEditingGuestName(e.target.value)}
                                                    className="text-xs font-bold text-slate-800 px-1.5 py-0.5 border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-emerald-500 w-full bg-white"
                                                    autoFocus
                                                    onKeyDown={(e) => {
                                                      if (e.key === 'Enter') handleSaveBookingName(booking.id, booking.coachId);
                                                      if (e.key === 'Escape') { setEditingBookingId(null); setEditingGuestName(''); }
                                                    }}
                                                  />
                                                  <button
                                                    onClick={() => handleSaveBookingName(booking.id, booking.coachId)}
                                                    className="text-emerald-600 hover:text-emerald-700 p-1 rounded hover:bg-slate-100 shrink-0"
                                                    title="Salva"
                                                  >
                                                    <Check className="w-3.5 h-3.5" />
                                                  </button>
                                                  <button
                                                    onClick={() => { setEditingBookingId(null); setEditingGuestName(''); }}
                                                    className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-100 shrink-0"
                                                    title="Annulla"
                                                  >
                                                    <X className="w-3.5 h-3.5" />
                                                  </button>
                                                </div>
                                              ) : (
                                                <div className="flex items-center gap-1.5 flex-wrap">
                                                  <span className="text-xs font-bold text-amber-900 truncate block">
                                                    {booking.guestName}
                                                  </span>
                                                  <span className="bg-amber-100 text-amber-800 border border-amber-200 text-[8px] font-bold px-1 rounded-full inline-flex items-center gap-0.5">
                                                    <Clock className="w-2.5 h-2.5" /> Riserva
                                                  </span>
                                                  {companionName && (
                                                    <span 
                                                      className="inline-flex items-center gap-1 px-1.5 py-0.2 rounded-md bg-amber-100 text-amber-900 border border-amber-300 font-bold text-[9px]"
                                                      title={`In riserva insieme a ${companionName}`}
                                                    >
                                                      <Users className="w-2.5 h-2.5 text-amber-700 shrink-0" />
                                                      <span>Insieme a {companionName}</span>
                                                    </span>
                                                  )}
                                                  {(booking.coachId === currentCoachId || isAdminMode) && (
                                                    <button
                                                      onClick={() => {
                                                        setEditingBookingId(booking.id);
                                                        setEditingGuestName(booking.guestName);
                                                      }}
                                                      className="text-slate-400 hover:text-slate-600 p-0.5 rounded transition-colors"
                                                      title="Modifica nome ospite"
                                                    >
                                                      <Pencil className="w-2.5 h-2.5" />
                                                    </button>
                                                  )}
                                                </div>
                                              )}

                                              <div className="flex items-center gap-1.5 mt-0.5 text-[9px] text-slate-500 flex-wrap">
                                                <span className={`px-1 rounded-xs font-semibold border ${coachStyles.bg} ${coachStyles.text} ${coachStyles.border}`}>
                                                  Coach {guestCoach?.name || 'Sconosciuto'}
                                                </span>
                                                <span className="text-slate-400">
                                                  Ospite #{booking.coachIndex + 1}
                                                </span>
                                                {isAdminMode && booking.timestamp && (
                                                  <span
                                                    className="inline-flex items-center gap-0.5 font-mono text-[9px] text-amber-800/80 bg-amber-100/70 px-1.5 py-0.2 rounded border border-amber-200/80"
                                                    title={`Inserito il ${formatBookingTimeFull(booking.timestamp)}`}
                                                  >
                                                    <Clock className="w-2.5 h-2.5 text-amber-600" />
                                                    {formatBookingTimeShort(booking.timestamp)}
                                                  </span>
                                                )}
                                              </div>
                                            </div>

                                            {(booking.coachId === currentCoachId || isAdminMode) && editingBookingId !== booking.id && (
                                              <button
                                                type="button"
                                                onClick={() => handleDeleteBooking(booking.id, booking.guestName, booking.coachId)}
                                                className="text-slate-400 hover:text-red-500 p-1 rounded-md hover:bg-slate-100 transition-colors shrink-0"
                                                title="Elimina Prenotazione"
                                              >
                                                <Trash2 className="w-3.5 h-3.5" />
                                              </button>
                                            )}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  </div>
                                );
                              })()}
                                  </div>
                                )}
                              </div>

                              {/* Quick booking trigger */}
                              <div className="pt-2 border-t border-slate-100">
                                {activeCoach ? (
                                  <button
                                    onClick={() => {
                                      setActiveBookingSlot(slot);
                                      setBookingPartySize(1);
                                      setNewSecondGuestName('');
                                    }}
                                    className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer ${
                                      getCoachColorClasses(activeCoach.color).bg
                                    } ${getCoachColorClasses(activeCoach.color).text} hover:opacity-90`}
                                  >
                                    <UserPlus className="w-4 h-4" />
                                    Prenota come {activeCoach.name}
                                  </button>
                                ) : (
                                  <p className="text-center text-xs text-slate-400">Seleziona un coach in alto per prenotare</p>
                                )}
                              </div>

                            </div>
                          );
                        })}
                      </div>

                    </div>
                  );
                });
              })()}
              </div>
            )}
          </>
        )}

        {activeTab === 'corpo' && (
          <>
            {/* 4. Days of the week horizontal selector bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
              {weekDates.map((dateStr) => {
                const dayName = getItalianDayName(dateStr);
                const isSelected = selectedCorpoDate === dateStr;
                const dayBookings = corpoBookings.filter(b => {
                  const parts = b.slotId.split('_');
                  return parts[1] === dateStr;
                });
                return (
                  <button
                    key={dateStr}
                    onClick={() => setSelectedCorpoDate(dateStr)}
                    className={`p-3.5 rounded-2xl border text-center flex flex-col items-center justify-center transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-md shadow-emerald-600/10 scale-102 font-bold'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-85">
                      {dayName}
                    </span>
                    <span className="text-base font-extrabold mt-1">
                      {formatItalianShortDate(dateStr)}
                    </span>
                    {dayBookings.length > 0 && (
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full mt-2 ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                      }`}>
                        {dayBookings.length} {dayBookings.length === 1 ? 'valutazione' : 'valutazioni'}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* SELETTORE FASCE ORARIE OGNI 30 MINUTI (NEW) */}
            <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div>
                  <h4 className="font-display font-extrabold text-sm sm:text-base text-slate-800 flex items-center gap-2">
                    <span>⏰</span> Fasce Orarie (Ogni 30 Minuti)
                  </h4>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Clicca su una fascia per visualizzarla, prenotarla o gestirla per {getItalianDayName(selectedCorpoDate)} {formatItalianDate(selectedCorpoDate)}.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
                {(() => {
                  const slots30Min = [
                    '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00',
                    '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30', '16:00',
                    '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30', '20:00'
                  ];

                  // Helper function to get status of slot
                  const getSlotStatus = (timeStr: string) => {
                    const [h, m] = timeStr.split(':').map(Number);
                    const minutes = h * 60 + m;

                    const dayName = getItalianDayName(selectedCorpoDate);
                    const isMonWedFri = ['Lunedì', 'Mercoledì', 'Venerdì'].includes(dayName);
                    const isMonWedFriAfternoon = isMonWedFri && (minutes >= 840); // 14:00 on is 840 mins

                    const slotId = `corpo_${selectedCorpoDate}_${timeStr}`;
                    const directBookings = corpoBookings.filter(b => b.slotId === slotId);

                    if (isMonWedFriAfternoon) {
                      // 1 person every 40 minutes rule. Check overlap within same day.
                      const overlapBooking = corpoBookings.find(b => {
                        const parts = b.slotId.split('_');
                        const otherDate = parts[1];
                        if (otherDate !== selectedCorpoDate) return false;
                        const otherTime = parts[2];
                        const [oh, om] = otherTime.split(':').map(Number);
                        const otherMinutes = oh * 60 + om;
                        return Math.abs(minutes - otherMinutes) < 40;
                      });

                      if (overlapBooking) {
                        const isDirect = overlapBooking.slotId === slotId;
                        return {
                          type: isDirect ? 'direct_booked' : 'overlap_locked',
                          bookings: [overlapBooking],
                          maxCapacity: 1,
                          isMonWedFriAfternoon: true,
                          label: isDirect ? `Occupato` : `Bloccato (${overlapBooking.slotId.split('_')[2]})`,
                          overlapTime: overlapBooking.slotId.split('_')[2],
                          guestName: overlapBooking.guestName
                        };
                      }

                      return {
                        type: 'free',
                        bookings: [],
                        maxCapacity: 1,
                        isMonWedFriAfternoon: true,
                        label: 'Libero'
                      };
                    } else {
                      // Normal slot: up to 3 people in contemporanea
                      if (directBookings.length >= 3) {
                        return {
                          type: 'full',
                          bookings: directBookings,
                          maxCapacity: 3,
                          isMonWedFriAfternoon: false,
                          label: 'Al completo'
                        };
                      } else if (directBookings.length > 0) {
                        return {
                          type: 'partially_booked',
                          bookings: directBookings,
                          maxCapacity: 3,
                          isMonWedFriAfternoon: false,
                          label: `${directBookings.length}/3 Prenotati`
                        };
                      } else {
                        return {
                          type: 'free',
                          bookings: [],
                          maxCapacity: 3,
                          isMonWedFriAfternoon: false,
                          label: 'Libero'
                        };
                      }
                    }
                  };

                  return slots30Min.map(timeStr => {
                    const status = getSlotStatus(timeStr);
                    const isSelected = corpoTime === timeStr;

                    let buttonClasses = 'p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center cursor-pointer ';
                    let labelContent = '';

                    if (status.type === 'direct_booked') {
                      buttonClasses += isSelected
                        ? 'bg-amber-600 border-amber-600 text-white font-bold scale-102 shadow-xs'
                        : 'bg-amber-50 border-amber-200 text-amber-800 hover:bg-amber-100';
                      labelContent = `👤 ${status.guestName}`;
                    } else if (status.type === 'overlap_locked') {
                      buttonClasses += 'bg-slate-50 border-slate-200 text-slate-400 opacity-60';
                      labelContent = `🚫 Sovra. ${status.overlapTime}`;
                    } else if (status.type === 'full') {
                      buttonClasses += 'bg-red-50 border-red-200 text-red-800 hover:bg-red-100';
                      labelContent = '👥 Al completo';
                    } else if (status.type === 'partially_booked') {
                      buttonClasses += isSelected
                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm font-bold scale-102'
                        : 'bg-emerald-50/60 border-emerald-200 text-emerald-800 hover:bg-emerald-100/70';
                      labelContent = `👥 ${status.bookings.length}/3 Prenotati`;
                    } else {
                      buttonClasses += isSelected
                        ? 'bg-emerald-600 border-emerald-600 text-white shadow-sm font-bold scale-102'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50';
                      labelContent = 'Libero';
                    }

                    return (
                      <button
                        key={timeStr}
                        type="button"
                        onClick={() => {
                          setCorpoTime(timeStr);
                          if (status.type === 'direct_booked') {
                            setSuccessMessage(`Fascia delle ore ${timeStr} occupata da ${status.guestName}`);
                            setTimeout(() => setSuccessMessage(''), 3000);
                          } else if (status.type === 'overlap_locked') {
                            setErrorMessage(`Questa fascia oraria si sovrappone a una valutazione già prenotata per le ore ${status.overlapTime}. Il lunedì, mercoledì e venerdì dalle 14:00 in poi è consentita solo 1 valutazione ogni 40 minuti.`);
                            setTimeout(() => setErrorMessage(''), 5000);
                          } else if (status.type === 'full') {
                            setErrorMessage(`Questa fascia oraria ha già raggiunto il limite massimo di 3 prenotazioni in contemporanea.`);
                            setTimeout(() => setErrorMessage(''), 4000);
                          } else {
                            // Partially booked or free
                            setCorpoGuestName('');
                            setCorpoNotes('');
                            setShowCorpoBookingModal(true);
                          }
                        }}
                        className={buttonClasses}
                      >
                        <span className="text-xs font-bold font-mono">{timeStr}</span>
                        <span className="text-[9px] font-bold mt-1 truncate max-w-full block">
                          {labelContent}
                        </span>
                      </button>
                    );
                  });
                })()}
              </div>
            </div>

            {/* 5. Timeline for Corpo Tab */}
            {isLoading ? (
              <div className="bg-white border border-slate-200 rounded-3xl p-12 shadow-xs text-center space-y-4">
                <div className="inline-block w-12 h-12 border-4 border-slate-200 border-t-emerald-600 rounded-full animate-spin"></div>
                <p className="text-sm font-medium text-slate-500">Recupero del calendario del club in corso...</p>
              </div>
            ) : (
              <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-6">
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="font-display font-extrabold text-lg text-slate-800 flex items-center gap-2">
                      <span>⚖️</span> Valutazioni Corporee di {getItalianDayName(selectedCorpoDate)} {formatItalianDate(selectedCorpoDate)}
                    </h3>
                    <p className="text-xs text-slate-500 mt-1">
                      Lunedì, mercoledì e venerdì dalle 14:00 in poi: max 1 persona ogni 40 minuti. Altri orari/giorni: fino a 3 persone in contemporanea.
                    </p>
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto">
                    {/* Coach filter inside Corpo tab */}
                    <select
                      value={coachFilter}
                      onChange={(e) => setCoachFilter(e.target.value)}
                      className="bg-slate-100 text-slate-700 text-xs font-semibold px-3 py-2 rounded-xl border-none outline-none focus:ring-2 focus:ring-emerald-500/20 w-full sm:w-40"
                    >
                      <option value="all">Tutti i Coach</option>
                      {coaches.map(c => (
                        <option key={c.id} value={c.id}>Solo {c.name}</option>
                      ))}
                    </select>

                    <button
                      onClick={() => {
                        setCorpoTime('09:00');
                        setCorpoGuestName('');
                        setCorpoNotes('');
                        setShowCorpoBookingModal(true);
                      }}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      Prenota Valutazione
                    </button>
                  </div>
                </div>

                {/* Filtered evaluations list */}
                {(() => {
                  let filteredCorpo = corpoBookings.filter(b => {
                    const parts = b.slotId.split('_');
                    return parts[1] === selectedCorpoDate;
                  });

                  if (coachFilter !== 'all') {
                    filteredCorpo = filteredCorpo.filter(b => b.coachId === coachFilter);
                  }

                  // Sort chronological by time
                  filteredCorpo.sort((a, b) => {
                    const timeA = a.slotId.split('_')[2];
                    const timeB = b.slotId.split('_')[2];
                    return timeA.localeCompare(timeB);
                  });

                  if (filteredCorpo.length === 0) {
                    return (
                      <div className="text-center py-16 space-y-4">
                        <div className="bg-slate-50 w-14 h-14 rounded-full flex items-center justify-center mx-auto text-slate-400 border border-slate-100">
                          <Calendar className="w-6 h-6 text-slate-400" />
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm font-semibold text-slate-700">Nessuna valutazione corporea</p>
                          <p className="text-xs text-slate-400 max-w-sm mx-auto">
                            Non ci sono valutazioni registrate per questa giornata. Lunedì, mercoledì e venerdì pomeriggio: max 1 persona ogni 40m. Altri giorni/orari: max 3 persone in contemporanea.
                          </p>
                        </div>
                        <button
                          onClick={() => {
                            setCorpoTime('09:00');
                            setCorpoGuestName('');
                            setCorpoNotes('');
                            setShowCorpoBookingModal(true);
                          }}
                          className="bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-xs font-bold px-4 py-2 rounded-xl transition-all border border-emerald-200 cursor-pointer inline-flex items-center gap-1.5"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          Prenota la Prima Ora
                        </button>
                      </div>
                    );
                  }

                  return (
                    <div className="relative border-l-2 border-slate-100 pl-6 ml-3 space-y-5 py-2">
                      {filteredCorpo.map(b => {
                        const timeStr = b.slotId.split('_')[2];
                        const bCoach = coaches.find(c => c.id === b.coachId);
                        const coachStyles = getCoachColorClasses(bCoach?.color || 'indigo');

                        return (
                          <div key={b.id} className="relative group">
                            {/* Timeline circle dot */}
                            <span className={`absolute -left-[33px] top-2.5 w-3.5 h-3.5 rounded-full border-2 border-white ring-4 ring-slate-100 flex items-center justify-center ${coachStyles.solid}`} />

                            <div className="bg-slate-50/50 hover:bg-slate-50 border border-slate-200/60 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-all">
                              <div className="space-y-1.5">
                                <div className="flex items-center gap-2.5 flex-wrap">
                                  <span className="font-mono text-xs font-bold text-slate-700 bg-white border border-slate-200 px-2.5 py-1 rounded-lg shadow-2xs">
                                    {timeStr}
                                  </span>
                                  {editingBookingId === b.id ? (
                                    <div className="flex items-center gap-1.5 py-0.5">
                                      <input
                                        type="text"
                                        value={editingGuestName}
                                        onChange={(e) => setEditingGuestName(e.target.value)}
                                        className="text-xs font-bold text-slate-800 px-1.5 py-0.5 border border-slate-300 rounded focus:outline-none focus:ring-1 focus:ring-emerald-500 w-full max-w-[150px] bg-white"
                                        autoFocus
                                        onKeyDown={(e) => {
                                          if (e.key === 'Enter') handleSaveBookingName(b.id, b.coachId);
                                          if (e.key === 'Escape') { setEditingBookingId(null); setEditingGuestName(''); }
                                        }}
                                      />
                                      <button
                                        onClick={() => handleSaveBookingName(b.id, b.coachId)}
                                        className="text-emerald-600 hover:text-emerald-700 p-1 rounded hover:bg-slate-200/50 shrink-0"
                                        title="Salva"
                                      >
                                        <Check className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        onClick={() => { setEditingBookingId(null); setEditingGuestName(''); }}
                                        className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-200/50 shrink-0"
                                        title="Annulla"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-1.5">
                                      <h4 className="text-sm font-bold text-slate-900">{b.guestName}</h4>
                                      {(b.coachId === currentCoachId || isAdminMode) && (
                                        <button
                                          onClick={() => {
                                            setEditingBookingId(b.id);
                                            setEditingGuestName(b.guestName);
                                          }}
                                          className="text-slate-400 hover:text-slate-600 p-0.5 rounded transition-colors"
                                          title="Modifica nome ospite"
                                        >
                                          <Pencil className="w-2.5 h-2.5" />
                                        </button>
                                      )}
                                    </div>
                                  )}
                                  <span className={`px-2 py-0.5 rounded-md font-semibold text-[9px] border ${coachStyles.bg} ${coachStyles.text} ${coachStyles.border}`}>
                                    Coach {bCoach?.name || 'Sconosciuto'}
                                  </span>
                                  {isAdminMode && b.timestamp && (
                                    <span
                                      className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200"
                                      title={`Inserito il ${formatBookingTimeFull(b.timestamp)}`}
                                    >
                                      <Clock className="w-2.5 h-2.5 text-slate-400" />
                                      {formatBookingTimeShort(b.timestamp)}
                                    </span>
                                  )}
                                </div>

                                {b.notes && (
                                  <p className="text-xs text-slate-500 italic bg-white/50 p-2.5 rounded-xl border border-slate-100 max-w-xl">
                                    &quot;{b.notes}&quot;
                                  </p>
                                )}
                              </div>

                              {(b.coachId === currentCoachId || isAdminMode) && editingBookingId !== b.id && (
                                <button
                                  onClick={() => handleDeleteBooking(b.id, b.guestName, b.coachId)}
                                  className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-2 rounded-xl transition-all cursor-pointer self-end sm:self-center"
                                  title="Annulla Valutazione"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            )}
          </>
        )}

        {/* SHAKE PARTY SECTION */}
        {activeTab === 'shakeparty' && (
          <div className="space-y-6 animate-fade-in">
            {/* Header Banner */}
            <div className="bg-gradient-to-br from-purple-900 via-indigo-950 to-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-purple-500/15 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-60 h-60 bg-pink-500/10 rounded-full blur-2xl pointer-events-none" />

              <div className="relative z-10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">🥤</span>
                      <span className="text-xs text-purple-300 font-extrabold uppercase tracking-wider">EVENTO MENSILE</span>
                      <span className="bg-purple-950/80 text-purple-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-purple-800">
                        Postazioni Illimitate ✨
                      </span>
                    </div>
                    <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                      {shakePartyConfig.title || 'Shake Party Mensile'}
                    </h2>
                    <p className="text-xs sm:text-sm text-purple-200/80 max-w-2xl">
                      Festa degustazione mensile e scoperta di benessere con Herbalife Nutrition. In questa scheda puoi prenotare i posti per tutti i tuoi ospiti senza limiti di capienza: tutte le postazioni prenotate sono confermate!
                    </p>
                  </div>

                  {isAdminMode && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditShakeDate(shakePartyConfig.date || '');
                        setEditShakeTime(shakePartyConfig.time || '20:30');
                        setEditShakeTitle(shakePartyConfig.title || 'Shake Party Mensile');
                        setEditShakeNotes(shakePartyConfig.notes || '');
                        setIsEditingShakeConfig(!isEditingShakeConfig);
                      }}
                      className="px-4 py-2.5 bg-purple-600/80 hover:bg-purple-600 text-white text-xs font-bold rounded-2xl transition-all border border-purple-400/30 flex items-center gap-2 shadow-xs shrink-0 cursor-pointer self-start sm:self-center"
                    >
                      <Settings className="w-4 h-4" />
                      <span>{isEditingShakeConfig ? 'Chiudi Impostazioni' : 'Imposta Data Shake Party'}</span>
                    </button>
                  )}
                </div>

                {/* Admin configuration editor */}
                {isAdminMode && isEditingShakeConfig && (
                  <form onSubmit={handleSaveShakeConfig} className="bg-slate-900/90 border border-purple-500/30 rounded-2xl p-5 space-y-4 animate-slide-down mt-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-purple-300 border-b border-slate-800 pb-2">
                      <Calendar className="w-4 h-4 text-purple-400" />
                      <span>Configurazione Data Shake Party (Admin)</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">Data Evento *</label>
                        <input
                          type="date"
                          required
                          value={editShakeDate}
                          onChange={(e) => setEditShakeDate(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:ring-2 focus:ring-purple-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">Orario Inizio *</label>
                        <input
                          type="time"
                          required
                          value={editShakeTime}
                          onChange={(e) => setEditShakeTime(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:ring-2 focus:ring-purple-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">Titolo Evento</label>
                        <input
                          type="text"
                          value={editShakeTitle}
                          onChange={(e) => setEditShakeTitle(e.target.value)}
                          placeholder="Shake Party Mensile"
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:ring-2 focus:ring-purple-500 outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Note o Dettagli per i Coach (Opzionali)</label>
                      <input
                        type="text"
                        value={editShakeNotes}
                        onChange={(e) => setEditShakeNotes(e.target.value)}
                        placeholder="Es. Portare uno shaker, ricette speciali e degustazione nuovi prodotti..."
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:ring-2 focus:ring-purple-500 outline-none"
                      />
                    </div>
                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setIsEditingShakeConfig(false)}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-all cursor-pointer"
                      >
                        Annulla
                      </button>
                      <button
                        type="submit"
                        disabled={actionLoading || !editShakeDate}
                        className="px-5 py-2 bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer disabled:opacity-50"
                      >
                        Salva Data e Dettagli
                      </button>
                    </div>
                  </form>
                )}

                {/* Date and info badge */}
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-2">
                  <div className="bg-slate-950/60 border border-purple-500/20 rounded-2xl p-4 flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center shrink-0">
                      <Calendar className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-purple-300/80 uppercase tracking-wider block">Data Programmata</span>
                      <span className="font-bold text-white text-sm sm:text-base">
                        {shakePartyConfig.date ? (
                          <>
                            {getItalianDayName(shakePartyConfig.date)} {formatItalianDateWithYear(shakePartyConfig.date)}
                          </>
                        ) : (
                          <span className="text-amber-400 italic">Data non ancora impostata</span>
                        )}
                      </span>
                    </div>
                  </div>

                  <div className="bg-slate-950/60 border border-purple-500/20 rounded-2xl p-4 flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-purple-500/20 text-purple-300 flex items-center justify-center shrink-0">
                      <Clock className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-purple-300/80 uppercase tracking-wider block">Orario Inizio</span>
                      <span className="font-bold text-white text-sm sm:text-base">
                        Ore {shakePartyConfig.time || '20:30'}
                      </span>
                    </div>
                  </div>

                  <div className="bg-slate-950/60 border border-purple-500/20 rounded-2xl p-4 flex items-center gap-3.5 sm:col-span-2 md:col-span-1">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                      <Users className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-emerald-300/80 uppercase tracking-wider block">Totale Postazioni</span>
                      <span className="font-bold text-white text-sm sm:text-base">
                        {shakeBookings.length} {shakeBookings.length === 1 ? 'Postazione' : 'Postazioni'} (Senza Limiti)
                      </span>
                    </div>
                  </div>
                </div>

                {shakePartyConfig.notes && (
                  <div className="bg-purple-950/50 border border-purple-500/30 rounded-2xl p-3.5 text-xs text-purple-200 flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                    <span>{shakePartyConfig.notes}</span>
                  </div>
                )}
              </div>
            </div>

            {/* If no date is set */}
            {!shakePartyConfig.date ? (
              <div className="bg-white border border-slate-200 rounded-3xl p-10 text-center space-y-3 shadow-xs">
                <div className="w-14 h-14 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mx-auto">
                  <Calendar className="w-7 h-7" />
                </div>
                <h3 className="font-display font-extrabold text-slate-800 text-lg">Data Shake Party non ancora definita</h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                  L&apos;amministratore imposterà la data mensile dello Shake Party. Non appena fissata, potrai prenotare le postazioni per te e i tuoi ospiti!
                </p>
                {isAdminMode && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditShakeDate(getTodayDateStr());
                      setEditShakeTime('20:30');
                      setIsEditingShakeConfig(true);
                    }}
                    className="mt-2 px-5 py-2.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer inline-flex items-center gap-2"
                  >
                    <Settings className="w-4 h-4" />
                    <span>Imposta la Data Adesso</span>
                  </button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6">
                {/* Form Prenotazione Postazione */}
                <div className="md:col-span-5 lg:col-span-4">
                  <div className="bg-white border border-slate-200 rounded-3xl p-5 lg:p-6 shadow-xs space-y-5 md:sticky md:top-28">
                    <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                      <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                        <UserPlus className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-slate-800 text-base">Prenota Postazione</h3>
                        <p className="text-xs text-slate-400">Postazioni senza limiti di capienza</p>
                      </div>
                    </div>

                    {activeCoach && (
                      <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-500">Prenotato da Coach:</span>
                        <span className="font-bold text-slate-800 flex items-center gap-1.5">
                          <span className={`w-2 h-2 rounded-full ${getCoachColorClasses(activeCoach.color).solid}`} />
                          {activeCoach.name}
                        </span>
                      </div>
                    )}

                    <form onSubmit={handleBookShakeParty} className="space-y-4">
                      {/* Sola o in 2 */}
                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1.5">
                          Partecipanti da prenotare
                        </label>
                        <div className="grid grid-cols-2 gap-2">
                          <button
                            type="button"
                            onClick={() => setShakePartySize(1)}
                            className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                              shakePartySize === 1
                                ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            <User className="w-3.5 h-3.5" />
                            <span>Viene da sola (1)</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setShakePartySize(2)}
                            className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                              shakePartySize === 2
                                ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                                : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            <Users className="w-3.5 h-3.5" />
                            <span>Vengono in 2 (2)</span>
                          </button>
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">
                          {shakePartySize === 2 ? 'Nome 1° Ospite *' : 'Nome dell\'Ospite *'}
                        </label>
                        <input
                          list="guest-names-datalist"
                          type="text"
                          required
                          placeholder={shakePartySize === 2 ? "Nome e Cognome 1° ospite" : "Nome e Cognome ospite"}
                          value={shakeGuestName}
                          onChange={(e) => setShakeGuestName(e.target.value)}
                          className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-purple-500/25 focus:border-purple-500 outline-none font-medium"
                        />
                      </div>

                      {shakePartySize === 2 && (
                        <div className="animate-fade-in space-y-1">
                          <div className="flex items-center justify-between">
                            <label className="block text-xs font-bold text-slate-600">
                              Nome 2° Ospite / Accompagnatore *
                            </label>
                            <span className="text-[10px] font-semibold text-purple-700 bg-purple-50 px-2 py-0.5 rounded-full border border-purple-200">
                              Occupa 2° posto
                            </span>
                          </div>
                          <input
                            list="guest-names-datalist"
                            type="text"
                            required
                            placeholder="Nome e Cognome 2° ospite"
                            value={shakeSecondGuestName}
                            onChange={(e) => setShakeSecondGuestName(e.target.value)}
                            className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-purple-500/25 focus:border-purple-500 outline-none font-medium"
                          />
                        </div>
                      )}

                      <div>
                        <label className="block text-xs font-bold text-slate-600 mb-1">
                          Note (Opzionale)
                        </label>
                        <input
                          type="text"
                          placeholder="Es. Intolleranze, gusti preferiti, prima volta..."
                          value={shakeNotes}
                          onChange={(e) => setShakeNotes(e.target.value)}
                          className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-purple-500/25 focus:border-purple-500 outline-none font-medium"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={
                          isBookingShake ||
                          !shakeGuestName.trim() ||
                          (shakePartySize === 2 && !shakeSecondGuestName.trim()) ||
                          checkCoachPaymentStatus(currentCoachId)?.status === 'blocked'
                        }
                        className="w-full bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold py-3 rounded-xl transition-all shadow-sm shadow-purple-600/20 flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                      >
                        {isBookingShake ? (
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4" />
                            <span>{shakePartySize === 2 ? 'Conferma Prenotazione (2 Postazioni)' : 'Conferma Prenotazione'}</span>
                          </>
                        )}
                      </button>
                    </form>
                  </div>
                </div>

                {/* Elenco Postazioni Prenotate */}
                <div className="md:col-span-7 lg:col-span-8 space-y-4">
                  <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-2xl bg-purple-50 text-purple-600 flex items-center justify-center shrink-0">
                          <Users className="w-5 h-5" />
                        </div>
                        <div>
                          <h3 className="font-display font-bold text-slate-800 text-base">
                            Postazioni Prenotate ({shakeBookings.length})
                          </h3>
                          <p className="text-xs text-slate-400">Tutti gli ospiti sono confermati (senza limiti di postazioni)</p>
                        </div>
                      </div>
                      <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full border border-emerald-200 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Tutti Confermati
                      </span>
                    </div>

                    {shakeBookings.length === 0 ? (
                      <div className="py-12 text-center space-y-3">
                        <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center mx-auto">
                          <Users className="w-6 h-6" />
                        </div>
                        <p className="text-sm font-bold text-slate-700">Nessuna postazione ancora prenotata</p>
                        <p className="text-xs text-slate-400 max-w-sm mx-auto">
                          Sii il primo ad aggiungere i tuoi ospiti per questa fantastica serata di festa e degustazione!
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {shakeBookings.map((b) => {
                          const bCoach = coaches.find(c => c.id === b.coachId);
                          const coachStyles = getCoachColorClasses(bCoach?.color || 'emerald');
                          const canManage = b.coachId === currentCoachId || isAdminMode;

                          return (
                            <div
                              key={b.id}
                              className="bg-slate-50/80 hover:bg-slate-50 border border-slate-200/80 rounded-2xl p-4 transition-all space-y-2.5 flex flex-col justify-between"
                            >
                              <div className="space-y-1.5">
                                <div className="flex items-center justify-between gap-2">
                                  {editingBookingId === b.id ? (
                                    <div className="flex items-center gap-1.5 w-full">
                                      <input
                                        type="text"
                                        value={editingGuestName}
                                        onChange={(e) => setEditingGuestName(e.target.value)}
                                        className="text-xs border border-purple-400 rounded-lg px-2 py-1 flex-1 font-bold outline-none"
                                        autoFocus
                                      />
                                      <button
                                        onClick={() => handleSaveBookingName(b.id, b.coachId)}
                                        className="text-emerald-600 hover:text-emerald-700 p-1 rounded hover:bg-emerald-50 shrink-0"
                                        title="Salva"
                                      >
                                        <Check className="w-3.5 h-3.5" />
                                      </button>
                                      <button
                                        onClick={() => { setEditingBookingId(null); setEditingGuestName(''); }}
                                        className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-200/50 shrink-0"
                                        title="Annulla"
                                      >
                                        <X className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  ) : (
                                    <div className="flex items-center gap-1.5">
                                      <h4 className="text-sm font-bold text-slate-900">{b.guestName}</h4>
                                      {canManage && (
                                        <button
                                          onClick={() => {
                                            setEditingBookingId(b.id);
                                            setEditingGuestName(b.guestName);
                                          }}
                                          className="text-slate-400 hover:text-slate-600 p-0.5 rounded transition-colors"
                                          title="Modifica nome ospite"
                                        >
                                          <Pencil className="w-2.5 h-2.5" />
                                        </button>
                                      )}
                                    </div>
                                  )}

                                  <span className="bg-emerald-100/70 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200 shrink-0">
                                    Confermato ✓
                                  </span>
                                </div>

                                <div className="flex items-center gap-2 flex-wrap">
                                  <span className={`px-2 py-0.5 rounded-md font-semibold text-[10px] border ${coachStyles.bg} ${coachStyles.text} ${coachStyles.border}`}>
                                    Coach {bCoach?.name || 'Sconosciuto'}
                                  </span>
                                  {isAdminMode && b.timestamp && (
                                    <span
                                      className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200"
                                      title={`Inserito il ${formatBookingTimeFull(b.timestamp)}`}
                                    >
                                      <Clock className="w-2.5 h-2.5 text-slate-400" />
                                      {formatBookingTimeShort(b.timestamp)}
                                    </span>
                                  )}
                                </div>

                                {b.notes && (
                                  <p className="text-xs text-slate-500 italic bg-white p-2 rounded-xl border border-slate-100">
                                    &quot;{b.notes}&quot;
                                  </p>
                                )}
                              </div>

                              {canManage && editingBookingId !== b.id && (
                                <div className="flex justify-end pt-1">
                                  <button
                                    onClick={() => handleDeleteBooking(b.id, b.guestName, b.coachId)}
                                    className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-xl transition-all cursor-pointer text-xs flex items-center gap-1"
                                    title="Annulla Postazione"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                    <span>Cancella</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* HOM SECTION */}
        {activeTab === 'hom' && (
          <div className="space-y-6 animate-fade-in">
            {/* Header Banner */}
            <div className="bg-gradient-to-br from-blue-950 via-slate-900 to-indigo-950 text-white rounded-3xl p-6 sm:p-8 shadow-xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-80 h-80 bg-blue-500/15 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-60 h-60 bg-sky-500/10 rounded-full blur-2xl pointer-events-none" />

              <div className="relative z-10 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl">🏢</span>
                      <span className="text-xs text-blue-300 font-extrabold uppercase tracking-wider">EVENTO SETTIMANALE</span>
                      <span className="bg-blue-950/80 text-blue-300 text-[10px] font-bold px-2.5 py-0.5 rounded-full border border-blue-800">
                        Postazioni Illimitate ✨
                      </span>
                    </div>
                    <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-white">
                      {homConfig.title || 'HOM - Herbalife Opportunity Meeting'}
                    </h2>
                    <p className="text-xs sm:text-sm text-blue-200/80 max-w-2xl">
                      Incontro di presentazione aziendale e opportunità di benessere Herbalife. L&apos;evento si svolge sempre ogni martedì sera: viene visualizzato e prenotabile solo il martedì successivo, senza alcun limite di postazioni!
                    </p>
                  </div>

                  {isAdminMode && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditHomTime(homConfig.time || '20:30');
                        setEditHomTitle(homConfig.title || 'HOM - Herbalife Opportunity Meeting');
                        setEditHomNotes(homConfig.notes || '');
                        setIsEditingHomConfig(!isEditingHomConfig);
                      }}
                      className="px-4 py-2.5 bg-blue-600/80 hover:bg-blue-600 text-white text-xs font-bold rounded-2xl transition-all border border-blue-400/30 flex items-center gap-2 shadow-xs shrink-0 cursor-pointer self-start sm:self-center"
                    >
                      <Settings className="w-4 h-4" />
                      <span>{isEditingHomConfig ? 'Chiudi Dettagli' : 'Personalizza Orario/Note'}</span>
                    </button>
                  )}
                </div>

                {/* Admin configuration editor */}
                {isAdminMode && isEditingHomConfig && (
                  <form onSubmit={handleSaveHomConfig} className="bg-slate-900/90 border border-blue-500/30 rounded-2xl p-5 space-y-4 animate-slide-down mt-4">
                    <div className="flex items-center gap-2 text-xs font-bold text-blue-300 border-b border-slate-800 pb-2">
                      <Clock className="w-4 h-4 text-blue-400" />
                      <span>Personalizzazione Evento HOM (Admin)</span>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">Orario Inizio *</label>
                        <input
                          type="time"
                          required
                          value={editHomTime}
                          onChange={(e) => setEditHomTime(e.target.value)}
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-slate-300 mb-1">Titolo Evento</label>
                        <input
                          type="text"
                          value={editHomTitle}
                          onChange={(e) => setEditHomTitle(e.target.value)}
                          placeholder="HOM - Herbalife Opportunity Meeting"
                          className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 outline-none"
                        />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-300 mb-1">Note o Info per i Coach (Opzionali)</label>
                      <input
                        type="text"
                        value={editHomNotes}
                        onChange={(e) => setEditHomNotes(e.target.value)}
                        placeholder="Es. Presentarsi 15 minuti prima, dress code smart casual..."
                        className="w-full bg-slate-950 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500 outline-none"
                      />
                    </div>
                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setIsEditingHomConfig(false)}
                        className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold rounded-xl transition-all cursor-pointer"
                      >
                        Annulla
                      </button>
                      <button
                        type="submit"
                        disabled={actionLoading}
                        className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl transition-all shadow-md cursor-pointer disabled:opacity-50"
                      >
                        Salva Dettagli HOM
                      </button>
                    </div>
                  </form>
                )}

                {/* Date and info badge */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                  <div className="bg-slate-950/60 border border-blue-500/20 rounded-2xl p-4 flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-blue-500/20 text-blue-300 flex items-center justify-center shrink-0">
                      <Calendar className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-blue-300/80 uppercase tracking-wider block">Prossimo Martedì Attivo</span>
                      <span className="font-bold text-white text-sm sm:text-base">
                        {getItalianDayName(homDate)} {formatItalianDateWithYear(homDate)}
                      </span>
                    </div>
                  </div>

                  <div className="bg-slate-950/60 border border-blue-500/20 rounded-2xl p-4 flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-blue-500/20 text-blue-300 flex items-center justify-center shrink-0">
                      <Clock className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-blue-300/80 uppercase tracking-wider block">Orario Inizio</span>
                      <span className="font-bold text-white text-sm sm:text-base">
                        Ore {homConfig.time || '20:30'}
                      </span>
                    </div>
                  </div>

                  <div className="bg-slate-950/60 border border-blue-500/20 rounded-2xl p-4 flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center shrink-0">
                      <Users className="w-6 h-6" />
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-emerald-300/80 uppercase tracking-wider block">Totale Postazioni</span>
                      <span className="font-bold text-white text-sm sm:text-base">
                        {homBookings.length} {homBookings.length === 1 ? 'Postazione' : 'Postazioni'} (Senza Limiti)
                      </span>
                    </div>
                  </div>
                </div>

                {homConfig.notes && (
                  <div className="bg-blue-950/50 border border-blue-500/30 rounded-2xl p-3.5 text-xs text-blue-200 flex items-start gap-2.5">
                    <Sparkles className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                    <span>{homConfig.notes}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Booking & List Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 lg:gap-6">
              {/* Form Prenotazione Postazione */}
              <div className="md:col-span-5 lg:col-span-4">
                <div className="bg-white border border-slate-200 rounded-3xl p-5 lg:p-6 shadow-xs space-y-5 md:sticky md:top-28">
                  <div className="flex items-center gap-3 border-b border-slate-100 pb-4">
                    <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                      <UserPlus className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-display font-bold text-slate-800 text-base">Prenota per Martedì</h3>
                      <p className="text-xs text-slate-400">{formatItalianDate(homDate)} • Senza limiti</p>
                    </div>
                  </div>

                  {activeCoach && (
                    <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-3 flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-500">Prenotato da Coach:</span>
                      <span className="font-bold text-slate-800 flex items-center gap-1.5">
                        <span className={`w-2 h-2 rounded-full ${getCoachColorClasses(activeCoach.color).solid}`} />
                        {activeCoach.name}
                      </span>
                    </div>
                  )}

                  <form onSubmit={handleBookHom} className="space-y-4">
                    {/* Sola o in 2 */}
                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1.5">
                        Partecipanti da prenotare
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setHomPartySize(1)}
                          className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                            homPartySize === 1
                              ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          <User className="w-3.5 h-3.5" />
                          <span>Viene da sola (1)</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setHomPartySize(2)}
                          className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                            homPartySize === 2
                              ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                              : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                          }`}
                        >
                          <Users className="w-3.5 h-3.5" />
                          <span>Vengono in 2 (2)</span>
                        </button>
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        {homPartySize === 2 ? 'Nome 1° Ospite *' : 'Nome dell\'Ospite *'}
                      </label>
                      <input
                        list="guest-names-datalist"
                        type="text"
                        required
                        placeholder={homPartySize === 2 ? "Nome e Cognome 1° ospite" : "Nome e Cognome ospite"}
                        value={homGuestName}
                        onChange={(e) => setHomGuestName(e.target.value)}
                        className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 outline-none font-medium"
                      />
                    </div>

                    {homPartySize === 2 && (
                      <div className="animate-fade-in space-y-1">
                        <div className="flex items-center justify-between">
                          <label className="block text-xs font-bold text-slate-600">
                            Nome 2° Ospite / Accompagnatore *
                          </label>
                          <span className="text-[10px] font-semibold text-blue-700 bg-blue-50 px-2 py-0.5 rounded-full border border-blue-200">
                            Occupa 2° posto
                          </span>
                        </div>
                        <input
                          list="guest-names-datalist"
                          type="text"
                          required
                          placeholder="Nome e Cognome 2° ospite"
                          value={homSecondGuestName}
                          onChange={(e) => setHomSecondGuestName(e.target.value)}
                          className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 outline-none font-medium"
                        />
                      </div>
                    )}

                    <div>
                      <label className="block text-xs font-bold text-slate-600 mb-1">
                        Note (Opzionale)
                      </label>
                      <input
                        type="text"
                        placeholder="Es. Interessato all'attività, ospite di Marco..."
                        value={homNotes}
                        onChange={(e) => setHomNotes(e.target.value)}
                        className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 outline-none font-medium"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={
                        isBookingHom ||
                        !homGuestName.trim() ||
                        (homPartySize === 2 && !homSecondGuestName.trim()) ||
                        checkCoachPaymentStatus(currentCoachId)?.status === 'blocked'
                      }
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold py-3 rounded-xl transition-all shadow-sm shadow-blue-600/20 flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer"
                    >
                      {isBookingHom ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4" />
                          <span>{homPartySize === 2 ? 'Conferma Prenotazione (2 Postazioni)' : 'Conferma Prenotazione'}</span>
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>

              {/* Elenco Postazioni Prenotate */}
              <div className="md:col-span-7 lg:col-span-8 space-y-4">
                <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <Users className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-slate-800 text-base">
                          Postazioni Prenotate per Martedì ({homBookings.length})
                        </h3>
                        <p className="text-xs text-slate-400">{formatItalianDate(homDate)} • Tutti i posti sono confermati</p>
                      </div>
                    </div>
                    <span className="bg-emerald-50 text-emerald-700 text-xs font-bold px-3 py-1 rounded-full border border-emerald-200 flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Tutti Confermati
                    </span>
                  </div>

                  {homBookings.length === 0 ? (
                    <div className="py-12 text-center space-y-3">
                      <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-2xl flex items-center justify-center mx-auto">
                        <Users className="w-6 h-6" />
                      </div>
                      <p className="text-sm font-bold text-slate-700">Nessuna postazione ancora prenotata per questo martedì</p>
                      <p className="text-xs text-slate-400 max-w-sm mx-auto">
                        Inserisci i tuoi ospiti per la serata HOM per riservare le loro postazioni.
                      </p>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {homBookings.map((b) => {
                        const bCoach = coaches.find(c => c.id === b.coachId);
                        const coachStyles = getCoachColorClasses(bCoach?.color || 'blue');
                        const canManage = b.coachId === currentCoachId || isAdminMode;

                        return (
                          <div
                            key={b.id}
                            className="bg-slate-50/80 hover:bg-slate-50 border border-slate-200/80 rounded-2xl p-4 transition-all space-y-2.5 flex flex-col justify-between"
                          >
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                {editingBookingId === b.id ? (
                                  <div className="flex items-center gap-1.5 w-full">
                                    <input
                                      type="text"
                                      value={editingGuestName}
                                      onChange={(e) => setEditingGuestName(e.target.value)}
                                      className="text-xs border border-blue-400 rounded-lg px-2 py-1 flex-1 font-bold outline-none"
                                      autoFocus
                                    />
                                    <button
                                      onClick={() => handleSaveBookingName(b.id, b.coachId)}
                                      className="text-emerald-600 hover:text-emerald-700 p-1 rounded hover:bg-emerald-50 shrink-0"
                                      title="Salva"
                                    >
                                      <Check className="w-3.5 h-3.5" />
                                    </button>
                                    <button
                                      onClick={() => { setEditingBookingId(null); setEditingGuestName(''); }}
                                      className="text-slate-400 hover:text-slate-600 p-1 rounded hover:bg-slate-200/50 shrink-0"
                                      title="Annulla"
                                    >
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex items-center gap-1.5">
                                    <h4 className="text-sm font-bold text-slate-900">{b.guestName}</h4>
                                    {canManage && (
                                      <button
                                        onClick={() => {
                                          setEditingBookingId(b.id);
                                          setEditingGuestName(b.guestName);
                                        }}
                                        className="text-slate-400 hover:text-slate-600 p-0.5 rounded transition-colors"
                                        title="Modifica nome ospite"
                                      >
                                        <Pencil className="w-2.5 h-2.5" />
                                      </button>
                                    )}
                                  </div>
                                )}

                                <span className="bg-emerald-100/70 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full border border-emerald-200 shrink-0">
                                  Confermato ✓
                                </span>
                              </div>

                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`px-2 py-0.5 rounded-md font-semibold text-[10px] border ${coachStyles.bg} ${coachStyles.text} ${coachStyles.border}`}>
                                  Coach {bCoach?.name || 'Sconosciuto'}
                                </span>
                                {isAdminMode && b.timestamp && (
                                  <span
                                    className="inline-flex items-center gap-1 font-mono text-[10px] text-slate-500 bg-white px-2 py-0.5 rounded-md border border-slate-200"
                                    title={`Inserito il ${formatBookingTimeFull(b.timestamp)}`}
                                  >
                                    <Clock className="w-2.5 h-2.5 text-slate-400" />
                                    {formatBookingTimeShort(b.timestamp)}
                                  </span>
                                )}
                              </div>

                              {b.notes && (
                                <p className="text-xs text-slate-500 italic bg-white p-2 rounded-xl border border-slate-100">
                                  &quot;{b.notes}&quot;
                                </p>
                              )}
                            </div>

                            {canManage && editingBookingId !== b.id && (
                              <div className="flex justify-end pt-1">
                                <button
                                  onClick={() => handleDeleteBooking(b.id, b.guestName, b.coachId)}
                                  className="text-slate-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-xl transition-all cursor-pointer text-xs flex items-center gap-1"
                                  title="Annulla Postazione"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>Cancella</span>
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* RESOCONTO SECTION */}
        {activeTab === 'resoconto' && (
          <AdminReport
            coaches={coaches}
            summaries={summaries}
            corpoBookings={corpoBookings}
            allBookings={allBookings}
            selectedMonday={selectedMonday}
            getCoachColorClasses={getCoachColorClasses}
            renderEarningsTracker={renderEarningsTracker}
            earnings={earnings}
            cheques={cheques}
          />
        )}
        </>
        )}

      </main>

      {/* FOOTER */}
      <footer className="bg-white border-t border-slate-200 mt-auto py-8 text-center text-xs text-slate-400 flex flex-col items-center justify-center gap-3">
        <div className="w-14 h-14 bg-white rounded-xl border border-slate-200/80 p-0 shadow-2xs hover:scale-105 transition-all">
          <img 
            src={logoUrl} 
            alt="The Wellness Hub Logo" 
            className="w-full h-full object-cover"
            referrerPolicy="no-referrer"
          />
        </div>
        <div>
          <p className="font-bold text-slate-600">The Wellness Hub © 2026</p>
          <p className="mt-0.5 text-slate-400">Piattaforma intelligente di prenotazione per trattamenti viso e valutazioni corporee.</p>
        </div>
      </footer>

      {/* Global Datalist for Guest Autocomplete */}
      <datalist id="guest-names-datalist">
        {members.map(m => (
          <option key={m.id} value={m.name}>
            {m.coachId ? `Coach: ${coaches.find(c => c.id === m.coachId)?.name || ''}` : ''}
          </option>
        ))}
      </datalist>

      {/* 7. Modal: BOOK GUEST FORM (Skin / Viso) - Mobile & Desktop Responsive */}
      {activeBookingSlot && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 z-[9999] overflow-y-auto animate-fade-in">
          <div className="bg-white w-full max-w-lg rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200 flex flex-col my-auto max-h-[90vh] sm:max-h-[85vh] overflow-hidden animate-scale-up">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 p-4 sm:p-5 shrink-0 bg-slate-50/90 rounded-t-2xl sm:rounded-t-3xl">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-pink-100 text-pink-700 flex items-center justify-center text-xl shrink-0">
                  {activeBookingSlot.treatmentType === 'viso' ? '🌸' : '⚖️'}
                </div>
                <div>
                  <h3 className="font-display font-black text-base sm:text-lg text-slate-900 leading-tight">
                    {activeBookingSlot.treatmentType === 'viso' ? 'Prenota Skin / Viso' : 'Nuova Prenotazione'}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">
                    {getItalianDayName(activeBookingSlot.date)} {formatItalianDate(activeBookingSlot.date)} alle ore {activeBookingSlot.time}
                  </p>
                </div>
              </div>
              <button 
                type="button"
                onClick={() => {
                  setActiveBookingSlot(null);
                  setNewGuestName('');
                  setNewSecondGuestName('');
                  setBookingPartySize(1);
                  setNewGuestNotes('');
                }}
                className="w-9 h-9 rounded-full bg-slate-200/80 hover:bg-slate-300 text-slate-600 font-bold text-base flex items-center justify-center transition-colors cursor-pointer touch-manipulation active:scale-95"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddBooking} className="flex flex-col flex-1 min-h-0 overflow-hidden">
              {/* Scrollable Body - Fully Touch Optimized for iOS Safari & Android */}
              <div 
                className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 touch-pan-y overscroll-y-contain pb-6" 
                style={{ WebkitOverflowScrolling: 'touch', touchAction: 'pan-y' }}
              >
                
                {/* Slot Summary Info */}
                <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 text-xs space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-slate-500">Disponibilità Turno:</span>
                    <span className="font-bold text-slate-800">
                      {activeBookingSlot.confirmedCount} / 12 confermati
                      {(() => {
                        const coachConfirmedGuests = (activeBookingSlot.bookings || []).filter(b => b.coachId === currentCoachId && b.status === 'confermato');
                        const hasBumpable = (activeBookingSlot.bookings || []).some(b => b.status === 'confermato' && (b.coachIndex || 0) >= 4);
                        const willJump = activeBookingSlot.confirmedCount >= 12 && coachConfirmedGuests.length < 4 && hasBumpable;

                        if (activeBookingSlot.confirmedCount < 12) {
                          return (
                            <span className="text-emerald-700 font-semibold ml-1.5 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                              {12 - activeBookingSlot.confirmedCount} {12 - activeBookingSlot.confirmedCount === 1 ? 'posto disp.' : 'posti disp.'}
                            </span>
                          );
                        } else if (willJump) {
                          return (
                            <span className="text-emerald-700 font-bold ml-1.5 bg-emerald-100/90 text-[10px] px-2 py-0.5 rounded-full border border-emerald-300 inline-flex items-center gap-1 shadow-3xs animate-pulse">
                              ⚡ Salta la coda (Quota prioritaria attiva)
                            </span>
                          );
                        } else {
                          return (
                            <span className="text-amber-700 font-semibold ml-1.5 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200">
                              In riserva
                            </span>
                          );
                        }
                      })()}
                    </span>
                  </div>
                  {activeCoach && (
                    <div className="flex justify-between items-center border-t border-slate-200/60 pt-1.5 mt-1">
                      <span className="font-semibold text-slate-500">Coach che prenota:</span>
                      <span className="font-bold text-slate-800 flex items-center gap-1.5">
                        <span className={`w-2.5 h-2.5 rounded-full ${getCoachColorClasses(activeCoach.color).solid}`} />
                        {activeCoach.name}
                      </span>
                    </div>
                  )}
                </div>

                {/* Selezione Sola o in 2 */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Quanti ospiti desideri inserire?
                  </label>
                  <div className="grid grid-cols-2 gap-2.5">
                    <button
                      type="button"
                      onClick={() => setBookingPartySize(1)}
                      className={`py-3 px-3 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer touch-manipulation active:scale-[0.98] ${
                        bookingPartySize === 1
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      <User className="w-4 h-4" />
                      <span>1 Ospite (1 posto)</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setBookingPartySize(2)}
                      className={`py-3 px-3 rounded-xl border text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-all cursor-pointer touch-manipulation active:scale-[0.98] ${
                        bookingPartySize === 2
                          ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm'
                          : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                      }`}
                    >
                      <Users className="w-4 h-4" />
                      <span>Vengono in 2 (2 posti)</span>
                    </button>
                  </div>
                </div>

                {/* Nome 1° Ospite */}
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {bookingPartySize === 2 ? 'Nome e Cognome 1° Ospite *' : 'Nome e Cognome Ospite *'}
                  </label>
                  <input
                    list="guest-names-datalist"
                    type="text"
                    required
                    placeholder="Es: Maria Rossi"
                    value={newGuestName}
                    onChange={(e) => setNewGuestName(e.target.value)}
                    className="w-full text-base border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-600 outline-none font-medium bg-white shadow-2xs"
                  />
                </div>

                {/* Nome 2° Ospite (se in 2) */}
                {bookingPartySize === 2 && (
                  <div className="animate-fade-in space-y-1.5">
                    <div className="flex items-center justify-between">
                      <label className="block text-xs font-bold text-slate-700">
                        Nome e Cognome 2° Ospite *
                      </label>
                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                        Occupa 2° postazione
                      </span>
                    </div>
                    <input
                      list="guest-names-datalist"
                      type="text"
                      required
                      placeholder="Es: Laura Bianchi"
                      value={newSecondGuestName}
                      onChange={(e) => setNewSecondGuestName(e.target.value)}
                      className="w-full text-base border border-slate-300 rounded-xl px-4 py-3 focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-600 outline-none font-medium bg-white shadow-2xs"
                    />
                  </div>
                )}

                {/* Error message inside modal if present */}
                {errorMessage && (
                  <div className="bg-red-50 border border-red-200 text-red-800 text-xs font-semibold p-3 rounded-xl animate-fade-in flex items-center gap-2">
                    <span>⚠️</span>
                    <span>{errorMessage}</span>
                  </div>
                )}

                {/* Reactive Payment Warnings with easy direct confirm */}
                {(() => {
                  const paymentCheckNew = checkCoachPaymentStatus(currentCoachId);
                  if (!paymentCheckNew) return null;
                  
                  if (paymentCheckNew.isPendingVerification) {
                    return (
                      <div className="bg-amber-50 border border-amber-300 text-amber-900 text-xs font-semibold p-3.5 rounded-xl flex items-start gap-2.5 animate-fade-in">
                        <span className="text-xl">⏳</span>
                        <div className="flex-1">
                          <p className="font-bold">Notifica Bonifico Inviata all'Admin</p>
                          <p className="text-[11px] text-amber-800 font-normal mt-0.5 leading-relaxed">
                            Hai inviato la segnalazione del bonifico per la quota di {paymentCheckNew.monthLabel} ("{paymentCheckNew.member.name}"). L'amministratore sbloccherà il profilo non appena verificato l'accredito.
                          </p>
                        </div>
                      </div>
                    );
                  } else if (paymentCheckNew.status === 'blocked') {
                    return (
                      <div className="bg-red-50 border border-red-200 text-red-800 text-xs font-semibold p-3.5 rounded-xl flex items-start gap-2.5 animate-fade-in">
                        <span className="text-xl">⚠️</span>
                        <div className="flex-1">
                          <p className="font-bold">Socio non in regola con la quota club!</p>
                          <p className="text-[11px] text-red-700 font-normal mt-0.5 leading-relaxed">
                            Il socio "{paymentCheckNew.member.name}" non ha versato la quota di {paymentCheckNew.monthLabel}. Per sbloccare le prenotazioni, effettua il bonifico e clicca qui sotto per inviare subito la notifica all'amministratore:
                          </p>
                          <button
                            type="button"
                            disabled={paymentInProgress}
                            onClick={() => handleDirectConfirmBankTransfer(paymentCheckNew.member, paymentCheckNew.ymKey)}
                            className="mt-3 w-full bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-bold text-xs py-3 px-4 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer touch-manipulation disabled:opacity-50"
                          >
                            {paymentInProgress ? (
                              <>
                                <span className="border-2 border-white border-t-transparent rounded-full w-4 h-4 animate-spin" />
                                <span>Invio notifica all'admin in corso...</span>
                              </>
                            ) : (
                              <>
                                <span className="text-base">🏦</span>
                                <span>Conferma Bonifico Effettuato (€{paymentCheckNew.member.quotaAmount !== undefined ? paymentCheckNew.member.quotaAmount : quotaAmount})</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  }
                  return null;
                })()}

                <div className="bg-emerald-50/70 p-3 rounded-xl border border-emerald-100/80 text-[11px] text-emerald-800">
                  <p>
                    💡 L&apos;ospite verrà automaticamente confermato o inserito in riserva in base alle 12 postazioni disponibili per il turno.
                  </p>
                </div>
              </div>

              {/* Sticky Footer with actions */}
              <div className="p-3.5 sm:p-4 bg-slate-50 border-t border-slate-100 shrink-0 flex gap-2.5 rounded-b-2xl sm:rounded-b-3xl">
                <button
                  type="button"
                  onClick={() => {
                    setActiveBookingSlot(null);
                    setNewGuestName('');
                    setNewSecondGuestName('');
                    setBookingPartySize(1);
                    setNewGuestNotes('');
                  }}
                  className="px-4 py-3 rounded-xl bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-bold transition-colors cursor-pointer touch-manipulation min-h-[46px]"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  disabled={
                    actionLoading || 
                    !newGuestName.trim() || 
                    (bookingPartySize === 2 && !newSecondGuestName.trim()) ||
                    checkCoachPaymentStatus(currentCoachId)?.status === 'blocked'
                  }
                  className="flex-1 py-3.5 px-4 rounded-xl text-xs sm:text-sm font-bold bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white shadow-md shadow-emerald-600/20 flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer touch-manipulation active:scale-[0.98] min-h-[46px]"
                >
                  <Check className="w-4 h-4" />
                  {checkCoachPaymentStatus(currentCoachId)?.status === 'blocked'
                    ? 'Quota Bloccata - Segnala Bonifico Sopra'
                    : bookingPartySize === 2 
                      ? 'Conferma Prenotazione (2 Postazioni)' 
                      : 'Conferma Prenotazione'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* 8. Modal: ADD MULTIPLE SLOTS PER DAY (ADMIN OR DELEGATED COACH) */}
      {(showCustomSlotModal || showMultiSlotModal) && canAddBookingSlots && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-200 p-6 sm:p-7 space-y-5 animate-scale-up my-8 max-h-[92vh] flex flex-col">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display font-black text-lg text-slate-900">
                    Aggiungi Turni del Giorno (Multipli)
                  </h3>
                  <p className="text-xs text-slate-500">
                    Inserisci più orari in un&apos;unica azione e specifica quali sono turni fissi e quali extra
                  </p>
                </div>
              </div>
              <button 
                onClick={() => {
                  setShowCustomSlotModal(false);
                  setShowMultiSlotModal(false);
                  setSelectedMultiTimes([]);
                }}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm p-1.5 rounded-xl hover:bg-slate-100 transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleAddMultiSlots} className="space-y-5 overflow-y-auto pr-1 flex-1">
              
              {/* Date & Treatment selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Data della Giornata *
                  </label>
                  <input
                    type="date"
                    required
                    value={multiSlotDate || customSlotDate}
                    onChange={(e) => {
                      setMultiSlotDate(e.target.value);
                      setCustomSlotDate(e.target.value);
                    }}
                    className="w-full text-sm font-semibold border border-slate-200 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 outline-none bg-slate-50/50"
                  />
                  {(multiSlotDate || customSlotDate) && (
                    <span className="text-[11px] font-bold text-emerald-700 mt-1 block">
                      📅 {getItalianDayName(multiSlotDate || customSlotDate)} {formatItalianDate(multiSlotDate || customSlotDate)}
                    </span>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    Tipo Trattamento
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setMultiSlotTreatment('viso')}
                      className={`p-2.5 rounded-xl text-xs font-bold border transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer ${
                        multiSlotTreatment === 'viso'
                          ? 'bg-emerald-50 border-emerald-500 text-emerald-800 ring-2 ring-emerald-500/10'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span>🌸</span> Viso (12 postazioni)
                    </button>
                    <button
                      type="button"
                      onClick={() => setMultiSlotTreatment('corpo')}
                      className={`p-2.5 rounded-xl text-xs font-bold border transition-all text-center flex items-center justify-center gap-1.5 cursor-pointer ${
                        multiSlotTreatment === 'corpo'
                          ? 'bg-purple-50 border-purple-500 text-purple-800 ring-2 ring-purple-500/10'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                      }`}
                    >
                      <span>⚖️</span> Corpo
                    </button>
                  </div>
                </div>
              </div>

              {/* Quick Presets */}
              <div className="bg-slate-50/80 p-4 rounded-2xl border border-slate-200/80 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600 uppercase tracking-wider">
                    ⚡ Selezioni Rapide
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleSetAllSelectedType('fisso')}
                      disabled={selectedMultiTimes.length === 0}
                      className="text-[10px] font-bold text-blue-700 bg-blue-50 hover:bg-blue-100 border border-blue-200 px-2 py-1 rounded-lg transition-colors cursor-pointer disabled:opacity-40"
                    >
                      Tutti Fissi 📌
                    </button>
                    <button
                      type="button"
                      onClick={() => handleSetAllSelectedType('extra')}
                      disabled={selectedMultiTimes.length === 0}
                      className="text-[10px] font-bold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 px-2 py-1 rounded-lg transition-colors cursor-pointer disabled:opacity-40"
                    >
                      Tutti Extra ⭐
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => handleApplyPreset('pomeriggio')}
                    className="text-xs font-bold px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
                  >
                    🌇 Pomeriggio Standard (15:00, 17:00, 19:00 Fissi)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyPreset('mattina')}
                    className="text-xs font-bold px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
                  >
                    🌅 Mattina Extra (09:00, 10:30, 12:00)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyPreset('giornata')}
                    className="text-xs font-bold px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-100 text-slate-700 transition-colors cursor-pointer"
                  >
                    🌟 Intera Giornata (Mattina + Pomeriggio)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleApplyPreset('none')}
                    className="text-xs font-bold px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 transition-colors cursor-pointer"
                  >
                    ✕ Svuota selezione
                  </button>
                </div>
              </div>

              {/* Times checklist */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                    Scegli gli orari e la tipologia (Fisso o Extra)
                  </label>
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-100">
                    {selectedMultiTimes.length} orari selezionati
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 max-h-60 overflow-y-auto p-1.5 border border-slate-100 rounded-2xl bg-slate-50/40">
                  {standardDayHourList.map((timeStr) => {
                    const selectedEntry = selectedMultiTimes.find(t => t.time === timeStr);
                    const isChecked = !!selectedEntry;
                    const slotType = selectedEntry?.slotType || 'fisso';

                    return (
                      <div
                        key={timeStr}
                        className={`p-2.5 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                          isChecked
                            ? 'bg-white border-emerald-400 shadow-2xs ring-1 ring-emerald-500/20'
                            : 'bg-white/60 border-slate-200/80 hover:bg-white'
                        }`}
                      >
                        <label className="flex items-center gap-2 cursor-pointer flex-1 select-none">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleMultiTime(timeStr, 'fisso')}
                            className="rounded text-emerald-600 focus:ring-emerald-500 w-4 h-4 cursor-pointer"
                          />
                          <span className={`font-mono font-bold text-xs ${isChecked ? 'text-slate-900' : 'text-slate-600'}`}>
                            {timeStr}
                          </span>
                        </label>

                        {isChecked && (
                          <div className="flex items-center bg-slate-100 p-0.5 rounded-lg border border-slate-200">
                            <button
                              type="button"
                              onClick={() => handleChangeMultiSlotType(timeStr, 'fisso')}
                              className={`px-1.5 py-0.5 text-[9px] font-bold rounded cursor-pointer transition-colors ${
                                slotType === 'fisso'
                                  ? 'bg-blue-600 text-white shadow-2xs'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                              title="Turno Fisso ordinario"
                            >
                              📌 Fisso
                            </button>
                            <button
                              type="button"
                              onClick={() => handleChangeMultiSlotType(timeStr, 'extra')}
                              className={`px-1.5 py-0.5 text-[9px] font-bold rounded cursor-pointer transition-colors ${
                                slotType === 'extra'
                                  ? 'bg-amber-500 text-white shadow-2xs'
                                  : 'text-slate-600 hover:text-slate-900'
                              }`}
                              title="Turno Straordinario Extra"
                            >
                              ⭐ Extra
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Add Custom Hour */}
              <div className="flex items-center gap-2 pt-1">
                <input
                  type="text"
                  placeholder="Altro orario (es. 16:15)"
                  value={customMultiTimeInput}
                  onChange={(e) => setCustomMultiTimeInput(e.target.value)}
                  className="text-xs border border-slate-200 rounded-xl px-3 py-2 w-44 focus:ring-2 focus:ring-emerald-500/25 outline-none bg-white"
                />
                <button
                  type="button"
                  onClick={handleAddCustomTimeInput}
                  className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-3 py-2 rounded-xl transition-colors cursor-pointer"
                >
                  + Aggiungi orario
                </button>
              </div>

              {/* Summary Banner */}
              <div className="bg-emerald-50/70 border border-emerald-200/80 rounded-2xl p-4 text-xs text-emerald-900 space-y-1">
                <div className="font-bold flex items-center justify-between">
                  <span>Riepilogo Azione:</span>
                  <span className="bg-emerald-200/60 px-2 py-0.5 rounded-full font-mono font-bold">
                    {selectedMultiTimes.length} turni
                  </span>
                </div>
                <p className="text-[11px] text-emerald-800 leading-relaxed">
                  Creerai o aggiornerai {selectedMultiTimes.length} turni per {(multiSlotDate || customSlotDate) ? formatItalianDate(multiSlotDate || customSlotDate) : 'la data selezionata'}:{' '}
                  <strong>{selectedMultiTimes.filter(t => t.slotType === 'fisso').length} Fissi</strong> e{' '}
                  <strong>{selectedMultiTimes.filter(t => t.slotType === 'extra').length} Extra</strong>.
                </p>
              </div>

              {/* Action buttons */}
              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowCustomSlotModal(false);
                    setShowMultiSlotModal(false);
                    setSelectedMultiTimes([]);
                  }}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-3 rounded-2xl transition-colors cursor-pointer"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  disabled={actionLoading || !(multiSlotDate || customSlotDate) || selectedMultiTimes.length === 0}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white text-xs font-bold py-3 rounded-2xl transition-all shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {actionLoading ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      Salva tutti i turni ({selectedMultiTimes.length})
                    </>
                  )}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* 9. Modal: ADMIN PASSWORD LOGIN */}
      {showAdminLoginModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-sm w-full shadow-xl border border-slate-200 p-6 space-y-4 animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display font-bold text-base text-slate-900 flex items-center gap-1.5">
                <Shield className="w-5 h-5 text-red-600" /> Accesso Amministratore
              </h3>
              <button 
                onClick={() => {
                  setShowAdminLoginModal(false);
                  setAdminPasswordInput('');
                }}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Inserisci Password Amministratore</label>
                <input
                  type="password"
                  required
                  autoFocus
                  placeholder="Password Amministratore"
                  value={adminPasswordInput}
                  onChange={(e) => setAdminPasswordInput(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-red-500/25 focus:border-red-500 outline-none font-mono"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowAdminLoginModal(false);
                    setAdminPasswordInput('');
                  }}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2.5 rounded-xl transition-colors cursor-pointer"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Unlock className="w-3.5 h-3.5" /> Accedi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 10. Modal: COACH PIN VERIFICATION */}
      {showPinVerifyModal && pendingCoachId && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-sm w-full shadow-xl border border-slate-200 p-6 space-y-4 animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display font-bold text-base text-slate-900 flex items-center gap-1.5">
                <Lock className="w-5 h-5 text-emerald-600" /> Verifica Identità Coach
              </h3>
              <button 
                onClick={() => {
                  setShowPinVerifyModal(false);
                  setPendingCoachId(null);
                  setPinInput('');
                }}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-slate-500">
              L'utenza di <strong>{coaches.find(c => c.id === pendingCoachId)?.name}</strong> è protetta da PIN. Inserisci il codice a 4 cifre per autenticarti.
            </p>

            <form onSubmit={handlePinSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Inserisci il PIN di Sicurezza</label>
                <input
                  type="password"
                  required
                  maxLength={4}
                  pattern="[0-9]*"
                  autoFocus
                  placeholder="••••"
                  value={pinInput}
                  onChange={(e) => setPinInput(e.target.value.replace(/\D/g, ''))}
                  className="w-full text-center text-lg tracking-widest font-bold border border-slate-200 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 outline-none font-mono"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowPinVerifyModal(false);
                    setPendingCoachId(null);
                    setPinInput('');
                  }}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2.5 rounded-xl transition-colors cursor-pointer"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  disabled={pinInput.length < 4}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl transition-all disabled:opacity-50 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Check className="w-3.5 h-3.5" /> Verifica
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 11. Modal: SLOT VISIBILITY RESTRICTIONS */}
      {showSlotRestrictionModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-xl border border-slate-200 p-6 space-y-4 animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display font-bold text-base text-slate-900 flex items-center gap-1.5">
                  <Shield className="w-5 h-5 text-amber-600" /> Restrizioni Visibilità Turno
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Definisci quali coach possono visualizzare e prenotare questo turno</p>
              </div>
              <button 
                onClick={() => setShowSlotRestrictionModal(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs space-y-1">
              <div className="flex justify-between">
                <span className="font-semibold text-slate-500">Giorno e Fascia Oraria:</span>
                <span className="font-bold text-slate-800">
                  {getItalianDayName(showSlotRestrictionModal.date)} {formatItalianDate(showSlotRestrictionModal.date)} alle {showSlotRestrictionModal.time}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <label className="block text-xs font-bold text-slate-600">Seleziona i Coach Abilitati a visualizzare:</label>
              
              <div className="space-y-1.5 max-h-52 overflow-y-auto pr-1">
                {coaches.map(c => {
                  const isChecked = (slotRestrictions[showSlotRestrictionModal.slotId] || []).includes(c.id);
                  return (
                    <label 
                      key={c.id} 
                      className="flex items-center justify-between p-2 rounded-lg border border-slate-100 bg-slate-50/50 hover:bg-slate-50 cursor-pointer text-xs"
                    >
                      <div className="flex items-center gap-2">
                        <span className={`w-2.5 h-2.5 rounded-full ${getCoachColorClasses(c.color).solid}`} />
                        <span className="font-semibold text-slate-800">{c.name}</span>
                      </div>
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          const currentAllowed = slotRestrictions[showSlotRestrictionModal.slotId] || [];
                          let nextAllowed: string[];
                          if (e.target.checked) {
                            nextAllowed = [...currentAllowed, c.id];
                          } else {
                            nextAllowed = currentAllowed.filter(id => id !== c.id);
                          }
                          setSlotRestrictions({
                            ...slotRestrictions,
                            [showSlotRestrictionModal.slotId]: nextAllowed
                          });
                        }}
                        className="w-4 h-4 text-emerald-600 border-slate-300 rounded focus:ring-emerald-500 cursor-pointer"
                      />
                    </label>
                  );
                })}
              </div>
              <p className="text-[10px] text-slate-400">Nota: se nessun coach viene selezionato, il turno sarà considerato di pubblico accesso (visibile a tutti).</p>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSlotRestrictionModal(null)}
                className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2.5 rounded-xl transition-colors cursor-pointer"
              >
                Annulla
              </button>
              <button
                onClick={() => {
                  const allowedList = slotRestrictions[showSlotRestrictionModal.slotId] || [];
                  handleSaveSlotRestrictions(showSlotRestrictionModal.slotId, allowedList);
                }}
                className="flex-1 bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" /> Salva Restrizioni
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 12. Modal: ADD CORPO BOOKING (VALUTAZIONI CORPOREE) */}
      {showCorpoBookingModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-xl border border-slate-200 p-6 space-y-4 animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display font-bold text-base text-slate-900 flex items-center gap-1.5">
                  <span>⚖️</span> Nuova Valutazione Corporea
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Fissa un appuntamento per {getItalianDayName(selectedCorpoDate)} {formatItalianDate(selectedCorpoDate)} alle ore {corpoTime}
                </p>
              </div>
              <button 
                onClick={() => {
                  setShowCorpoBookingModal(false);
                  setCorpoGuestName('');
                  setCorpoNotes('');
                }}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddCorpoBooking} className="space-y-4">
              {/* Coach Selection */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Coach Operatore</label>
                <select
                  value={currentCoachId}
                  onChange={(e) => setCurrentCoachId(e.target.value)}
                  className="w-full text-xs border border-slate-200 rounded-lg p-2.5 focus:ring-1 focus:ring-emerald-500 outline-none bg-slate-50 font-semibold"
                >
                  <option value="">Seleziona Coach...</option>
                  {coaches.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>

              {/* Guest Name */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Nome Ospite / Cliente</label>
                <input
                  list="guest-names-datalist"
                  type="text"
                  required
                  autoFocus
                  placeholder="E.g., Maria Rossi"
                  value={corpoGuestName}
                  onChange={(e) => setCorpoGuestName(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 outline-none font-medium"
                />
              </div>

              {/* Reactive Payment Warnings */}
              {(() => {
                const paymentCheckCorpo = checkCoachPaymentStatus(currentCoachId);
                if (!paymentCheckCorpo) return null;
                
                if (paymentCheckCorpo.isPendingVerification) {
                  return (
                    <div className="bg-amber-50 border border-amber-300 text-amber-900 text-xs font-semibold p-3.5 rounded-xl flex items-start gap-2 animate-fade-in">
                      <span className="text-sm">⏳</span>
                      <div className="flex-1">
                        <p className="font-bold">Verifica Bonifico in Corso</p>
                        <p className="text-[11px] text-amber-800 font-normal mt-0.5">
                          Hai inviato la segnalazione del bonifico per la quota di {paymentCheckCorpo.monthLabel} ("{paymentCheckCorpo.member.name}"). L'amministratore è stato notificato e sbloccherà il profilo non appena verificato l'accredito contabile.
                        </p>
                        <button
                          type="button"
                          onClick={() => handleInitiatePayment(paymentCheckCorpo.member, paymentCheckCorpo.ymKey)}
                          className="mt-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10px] px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                        >
                          Dettagli Bonifico Inviato
                        </button>
                      </div>
                    </div>
                  );
                } else if (paymentCheckCorpo.status === 'blocked') {
                  return (
                    <div className="bg-red-50 border border-red-200 text-red-800 text-xs font-semibold p-3.5 rounded-xl flex items-start gap-2 animate-fade-in">
                      <span className="text-sm">⚠️</span>
                      <div className="flex-1">
                        <p className="font-bold">Socio non in regola con il pagamento!</p>
                        <p className="text-[11px] text-red-700 font-normal mt-0.5">
                          Il socio "{paymentCheckCorpo.member.name}" (associato a questo profilo coach) non ha versato la quota di {paymentCheckCorpo.monthLabel} (scaduta il 5 del mese). Non è abilitato a inserire prenotazioni nel sistema.
                        </p>
                        <button
                          type="button"
                          onClick={() => handleInitiatePayment(paymentCheckCorpo.member, paymentCheckCorpo.ymKey)}
                          className="mt-2 bg-red-600 hover:bg-red-700 text-white font-bold text-[10px] px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                        >
                          Paga Quota (€{paymentCheckCorpo.member.quotaAmount !== undefined ? paymentCheckCorpo.member.quotaAmount : quotaAmount})
                        </button>
                      </div>
                    </div>
                  );
                } else if (paymentCheckCorpo.status === 'reminder') {
                  return (
                    <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold p-3.5 rounded-xl flex items-start gap-2 animate-fade-in">
                      <span className="text-sm">🔔</span>
                      <div className="flex-1">
                        <p className="font-bold">Promemoria quota in scadenza!</p>
                        <p className="text-[11px] text-amber-700 font-normal mt-0.5">
                          Ricorda al socio "{paymentCheckCorpo.member.name}" (associato a questo profilo coach) di saldare la quota di {paymentCheckCorpo.monthLabel} entro il 5 del mese.
                        </p>
                        <button
                          type="button"
                          onClick={() => handleInitiatePayment(paymentCheckCorpo.member, paymentCheckCorpo.ymKey)}
                          className="mt-2 bg-amber-600 hover:bg-amber-700 text-white font-bold text-[10px] px-2.5 py-1 rounded-md transition-colors cursor-pointer"
                        >
                          Paga Quota (€{paymentCheckCorpo.member.quotaAmount !== undefined ? paymentCheckCorpo.member.quotaAmount : quotaAmount})
                        </button>
                      </div>
                    </div>
                  );
                }
                return null;
              })()}

              {/* Notes */}
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Note / Obiettivi (Opzionale)</label>
                <textarea
                  placeholder="E.g., Impedenziometria, consigli alimentari, prima visita..."
                  value={corpoNotes}
                  onChange={(e) => setCorpoNotes(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 outline-none h-20 resize-none"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowCorpoBookingModal(false);
                    setCorpoGuestName('');
                    setCorpoNotes('');
                  }}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2.5 rounded-xl transition-colors cursor-pointer"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  disabled={actionLoading || !corpoGuestName.trim() || !currentCoachId || checkCoachPaymentStatus(currentCoachId)?.status === 'blocked'}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-sm shadow-emerald-600/10 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <Check className="w-3.5 h-3.5" /> Prenota
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: COACH SELF-REGISTRATION */}
      {showCoachRegisterModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-xl border border-slate-200 p-6 space-y-4 animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display font-bold text-base text-slate-900 flex items-center gap-1.5">
                  <UserPlus className="w-5 h-5 text-emerald-600" /> Registrati come Coach
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">Invia la tua richiesta di registrazione all'amministratore</p>
              </div>
              <button 
                onClick={() => {
                  setShowCoachRegisterModal(false);
                  setRegName('');
                  setRegPhone('');
                  setRegEmail('');
                  setRegSponsor('');
                }}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleCoachRegisterSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Nome e Cognome *</label>
                <input
                  type="text"
                  required
                  placeholder="E.g., Mario Rossi"
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 outline-none font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Cellulare *</label>
                <input
                  type="tel"
                  required
                  placeholder="E.g., +39 333 1234567"
                  value={regPhone}
                  onChange={(e) => setRegPhone(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 outline-none font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Email *</label>
                <input
                  type="email"
                  required
                  placeholder="E.g., mario.rossi@example.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 outline-none font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Nome Sponsor *</label>
                <input
                  type="text"
                  required
                  placeholder="E.g., Luigi Verdi"
                  value={regSponsor}
                  onChange={(e) => setRegSponsor(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 outline-none font-medium"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowCoachRegisterModal(false);
                    setRegName('');
                    setRegPhone('');
                    setRegEmail('');
                    setRegSponsor('');
                  }}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2.5 rounded-xl transition-colors cursor-pointer"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  disabled={actionLoading || !regName.trim() || !regPhone.trim() || !regEmail.trim() || !regSponsor.trim()}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-sm shadow-emerald-600/10 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  {actionLoading ? 'Invio in corso...' : 'Invia Richiesta'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: ADMIN PENDING REGISTRATIONS MANAGER */}
      {showPendingRegistrationsModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-xl border border-slate-200 p-6 space-y-4 animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display font-bold text-base text-slate-900 flex items-center gap-1.5">
                  <UserPlus className="w-5 h-5 text-amber-600" /> Gestione Richieste Registrazione
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Visualizza e decidi l'approvazione dei nuovi coach registrati autonomamente
                </p>
              </div>
              <button 
                onClick={() => setShowPendingRegistrationsModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {pendingRegistrations.length === 0 ? (
              <div className="text-center py-10 text-slate-400 italic text-sm">
                Nessuna richiesta di registrazione in attesa.
              </div>
            ) : (
              <div className="space-y-4 max-h-[450px] overflow-y-auto pr-1">
                {pendingRegistrations.map((reg) => (
                  <PendingRegistrationRow 
                    key={reg.id} 
                    reg={reg} 
                    onApprove={async (id, color, pin) => {
                      await handleApproveRegistration(id, color, pin);
                    }} 
                    onReject={async (id) => {
                      await handleRejectRegistration(id);
                    }}
                    actionLoading={actionLoading}
                  />
                ))}
              </div>
            )}

            <div className="flex justify-end pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setShowPendingRegistrationsModal(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-4 py-2 rounded-xl transition-colors cursor-pointer"
              >
                Chiudi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: COACH REGISTRY DETAILS */}
      {selectedCoachForDetails && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-xl border border-slate-200 p-6 space-y-4 animate-scale-up max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-1.5">
                <UserCheck className="w-5 h-5 text-emerald-600" />
                <h3 className="font-display font-bold text-base text-slate-900">
                  {isEditingCoach ? 'Modifica Anagrafica Coach' : 'Anagrafica Completa Coach'}
                </h3>
              </div>
              <button 
                onClick={handleCloseDetails}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4">
              {/* Header profile with large letter / initials */}
              <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100">
                <div className={`w-12 h-12 rounded-full ${getCoachColorClasses(selectedCoachForDetails.color).solid} flex items-center justify-center text-white font-display font-extrabold text-xl shadow-inner`}>
                  {selectedCoachForDetails.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <h4 className="font-bold text-slate-800 text-lg flex items-center gap-1.5">
                    {selectedCoachForDetails.name}
                    {selectedCoachForDetails.isAdmin && (
                      <span className="bg-red-50 text-red-700 text-[9px] font-bold px-1.5 py-0.5 rounded border border-red-200 flex items-center gap-0.5">
                        <Crown className="w-2.5 h-2.5" /> Admin
                      </span>
                    )}
                  </h4>
                  <span className="text-xs text-slate-400 font-medium">ID: {selectedCoachForDetails.id}</span>
                </div>
              </div>

              {isEditingCoach ? (
                /* EDIT MODE FORM */
                <form 
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleUpdateCoach(selectedCoachForDetails.id);
                  }}
                  className="space-y-3 text-left"
                >
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block border-b border-slate-100 pb-1">Modifica Dati Coach</span>
                  
                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-semibold text-slate-500">Nome</label>
                    <input
                      type="text"
                      value={editCoachName}
                      onChange={(e) => setEditCoachName(e.target.value)}
                      className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 focus:outline-none font-medium"
                      required
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-semibold text-slate-500">Telefono / Cellulare</label>
                    <input
                      type="tel"
                      value={editCoachPhone}
                      onChange={(e) => setEditCoachPhone(e.target.value)}
                      className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 focus:outline-none font-medium"
                      placeholder="es. +39 34567890"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-semibold text-slate-500">Email</label>
                    <input
                      type="email"
                      value={editCoachEmail}
                      onChange={(e) => setEditCoachEmail(e.target.value)}
                      className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 focus:outline-none font-medium"
                      placeholder="es. coach@esempio.com"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-semibold text-slate-500">Sponsor</label>
                    <input
                      type="text"
                      value={editCoachSponsorName}
                      onChange={(e) => setEditCoachSponsorName(e.target.value)}
                      className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 focus:outline-none font-medium"
                      placeholder="Nome dello Sponsor"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-semibold text-slate-500">PIN di Sicurezza (4 Cifre)</label>
                    <input
                      type="text"
                      maxLength={4}
                      inputMode="numeric"
                      value={editCoachPin}
                      onChange={(e) => setEditCoachPin(e.target.value.replace(/\D/g, ''))}
                      placeholder="PIN a 4 cifre"
                      className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 focus:outline-none font-mono font-bold"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[11px] font-semibold text-slate-500">Qualifica</label>
                    <select
                      value={editCoachStatus}
                      onChange={(e) => setEditCoachStatus(e.target.value)}
                      className="border border-slate-200 rounded-lg px-3 py-2 text-sm bg-white text-slate-800 focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 focus:outline-none font-medium cursor-pointer"
                    >
                      {[
                        'Distributore',
                        'Senior Consultant',
                        'Qualified Producer',
                        'Supervisore',
                        'World Team',
                        'Active World Team',
                        'GET',
                        'GET 2.5k',
                        'Millionaire Team',
                        'Milionarie Team 7.5K',
                        'President Team'
                      ].map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                    <button
                      type="submit"
                      disabled={actionLoading}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors cursor-pointer flex-1"
                    >
                      {actionLoading ? 'Salvataggio...' : 'Salva Modifiche'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditingCoach(false)}
                      className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold px-4 py-2.5 rounded-xl transition-colors cursor-pointer flex-1"
                    >
                      Annulla
                    </button>
                  </div>
                </form>
              ) : (
                /* VIEW MODE DISPLAY */
                <div className="space-y-3 text-left">
                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block border-b border-slate-100 pb-1">Dati Personali & Contatti</span>
                  
                  <div className="flex items-start gap-3 text-xs">
                    <Phone className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-slate-400 font-medium">Telefono / Cellulare</span>
                      <span className="font-bold text-slate-800 text-sm">
                        {selectedCoachForDetails.phone || 'Non specificato'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 text-xs">
                    <Mail className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-slate-400 font-medium">Email</span>
                      <span className="font-bold text-slate-800 text-sm break-all">
                        {selectedCoachForDetails.email || 'Non specificato'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 text-xs">
                    <UserCheck className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-slate-400 font-medium">Sponsor</span>
                      <span className="font-bold text-slate-800 text-sm">
                        {selectedCoachForDetails.sponsorName || 'N/D'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 text-xs">
                    <Calendar className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-slate-400 font-medium">Data Registrazione</span>
                      <span className="font-bold text-slate-800 text-sm">
                        {selectedCoachForDetails.timestamp 
                          ? new Date(selectedCoachForDetails.timestamp).toLocaleDateString('it-IT', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })
                          : 'Utenza di sistema iniziale'
                        }
                      </span>
                    </div>
                  </div>

                  <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block border-b border-slate-100 pt-2 pb-1">Inquadramento & Sicurezza</span>

                  <div className="flex items-start gap-3 text-xs">
                    <Crown className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-slate-400 font-medium">Qualifica</span>
                      <span className="font-bold text-emerald-800 text-xs bg-emerald-50 border border-emerald-100 px-2.5 py-1 rounded-full inline-block mt-0.5">
                        {selectedCoachForDetails.status || 'Distributore'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 text-xs">
                    <Lock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-slate-400 font-medium">PIN di Sicurezza</span>
                      <span className="font-bold text-slate-800 font-mono text-sm bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 mt-0.5 inline-block">
                        {selectedCoachForDetails.pin || 'Nessun PIN (Accesso Libero)'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 text-xs">
                    <Clock className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="block text-slate-400 font-medium">Attività Settimanale</span>
                      <span className="font-bold text-slate-800 text-sm">
                        {getCoachWeeklyConfirmedCount(selectedCoachForDetails.id)} ospiti confermati questa settimana
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => startEditingCoach(selectedCoachForDetails)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors cursor-pointer flex-1 flex items-center justify-center gap-1.5"
                    >
                      ✏️ Modifica Dati
                    </button>
                    <button
                      type="button"
                      onClick={handleCloseDetails}
                      className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-colors cursor-pointer flex-1"
                    >
                      Chiudi Anagrafica
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FORCE RULES ACCEPTANCE POPUP (FIRST ACCESS) */}
      {isLoggedIn && activeCoach && !activeCoach.acceptedRules && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-[1000] p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-xl w-full p-6 sm:p-8 space-y-6 shadow-2xl max-h-[90vh] overflow-y-auto animate-scale-up">
            <div className="text-center space-y-2">
              <div className="w-12 h-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto border border-emerald-100">
                <span className="text-2xl">📋</span>
              </div>
              <h2 className="font-display font-bold text-xl text-slate-900 tracking-tight">Regolamento The Wellness Hub</h2>
              <p className="text-xs text-slate-500">
                Ciao {activeCoach.name}, prima di accedere al tuo account e iniziare ad inserire prenotazioni, ti chiediamo di leggere e accettare il regolamento del club.
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 sm:p-5 text-slate-700 text-xs leading-relaxed whitespace-pre-line max-h-60 overflow-y-auto text-left font-medium">
              {regolamento || "Nessun regolamento impostato."}
            </div>

            <div className="space-y-4 pt-2">
              <label className="flex items-start gap-3 text-slate-800 text-xs font-semibold cursor-pointer p-3 bg-slate-50 hover:bg-slate-100/80 transition-colors rounded-xl border border-slate-150 select-none">
                <input
                  type="checkbox"
                  checked={rulesAcceptedCheckbox}
                  onChange={(e) => setRulesAcceptedCheckbox(e.target.checked)}
                  className="w-4 h-4 rounded text-emerald-600 border-slate-300 focus:ring-emerald-500 mt-0.5"
                />
                <span className="flex-1 text-slate-700 font-bold">
                  Ho letto e accetto integralmente il regolamento del club
                </span>
              </label>

              <button
                type="button"
                disabled={!rulesAcceptedCheckbox || actionLoading}
                onClick={() => handleAcceptRegolamento(activeCoach.id)}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-3 px-4 rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
              >
                {actionLoading ? (
                  <span className="border-2 border-white border-t-transparent rounded-full w-4 h-4 animate-spin" />
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    Procedi e Accedi al Calendario
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FORCE/AUTOMATIC PAYMENT REMINDER OR BLOCK NOTICE POPUP */}
      {isLoggedIn && currentCoachId && !isAdminMode && !hasDismissedPaymentNotice && (() => {
        const paymentStatus = checkCoachPaymentStatus(currentCoachId);
        if (!paymentStatus) return null;
        
        const isBlocked = paymentStatus.status === 'blocked';
        return (
          <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-sm flex items-center justify-center z-[999] p-3 sm:p-4 animate-fade-in overflow-y-auto">
            <div className="bg-white rounded-2xl sm:rounded-3xl border border-slate-250 max-w-lg w-full p-5 sm:p-6 shadow-2xl animate-scale-up text-left my-auto max-h-[90vh] flex flex-col">
              
              {/* Header */}
              <div className="flex items-start gap-3.5 pb-3 border-b border-slate-100 shrink-0">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center shrink-0 border ${
                  isBlocked ? 'bg-red-50 text-red-600 border-red-100' : 'bg-amber-50 text-amber-600 border-amber-100'
                }`}>
                  <span className="text-2xl">{isBlocked ? '⚠️' : '🔔'}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-display font-black text-base sm:text-lg text-slate-900 tracking-tight leading-tight">
                    {isBlocked ? 'Accesso Limitato: Quota Club Scaduta' : 'Scadenza Quota in Arrivo'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {isBlocked 
                      ? 'Rilevato mancato versamento della quota mensile stabilita per accedere ai servizi del club.' 
                      : 'Gentile socio, ti ricordiamo la scadenza imminente della quota associativa mensile.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setHasDismissedPaymentNotice(true)}
                  className="w-8 h-8 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 font-bold text-sm flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  ✕
                </button>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 overflow-y-auto py-3 space-y-3.5 touch-pan-y overscroll-y-contain pr-1" style={{ WebkitOverflowScrolling: 'touch' }}>
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-150 text-slate-700 text-xs space-y-1 leading-relaxed">
                  <p>
                    Il socio associato a questo account, <strong className="font-bold text-slate-900">"{paymentStatus.member.name}"</strong>, ha la quota mensile impostata a <strong className="font-bold text-slate-900">€{paymentStatus.member.quotaAmount !== undefined ? paymentStatus.member.quotaAmount : quotaAmount}</strong> per il mese di <strong className="font-bold text-slate-900">{paymentStatus.monthLabel}</strong>.
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {isBlocked 
                      ? 'Le funzionalità di inserimento nuove prenotazioni sono temporaneamente sospese fino alla verifica del pagamento da parte dell\'admin.' 
                      : 'Ricorda di regolarizzare entro il giorno 5 del mese per evitare limitazioni.'}
                  </p>
                </div>

                {paymentStatus.isPendingVerification && (
                  <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-250 text-amber-900 text-xs space-y-1.5 animate-fade-in">
                    <div className="font-bold flex items-center gap-1.5">
                      <span>⏳</span> Notifica bonifico già inviata all'Amministratore
                    </div>
                    <p className="text-[11px] text-amber-800 leading-relaxed font-normal">
                      Hai già inviato la segnalazione del bonifico per la quota di {paymentStatus.monthLabel}. L'amministratore è stato notificato e sbloccherà il profilo non appena verificato l'accredito contabile.
                    </p>
                  </div>
                )}

                {errorMessage && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
                    <span>⚠️</span>
                    <span>{errorMessage}</span>
                  </div>
                )}

                <div className="bg-slate-50/70 p-4 rounded-xl border border-slate-150 space-y-2.5">
                  <span className="block text-[11px] font-bold text-slate-700 uppercase tracking-wide">
                    Coordinate Bancarie (Solo Bonifico):
                  </span>
                  
                  <div className="space-y-2">
                    <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-2xs">
                      <span className="block text-[8px] text-slate-400 font-sans font-bold uppercase tracking-wider">Intestatario IBAN</span>
                      <strong className="text-slate-800 text-xs font-semibold block mt-0.5 select-all">{ibanHolder || "Lorenzo Wellness"}</strong>
                    </div>

                    <div className="bg-white p-2.5 rounded-lg border border-slate-200 shadow-2xs">
                      <span className="block text-[8px] text-slate-400 font-sans font-bold uppercase tracking-wider">IBAN per Bonifico</span>
                      <strong className="text-slate-800 text-xs font-mono font-bold block mt-0.5 select-all break-all">{iban || "IT00A0000000000000000000000"}</strong>
                    </div>
                  </div>

                  <p className="text-[10px] text-slate-500 font-medium">
                    Causale da inserire: <strong className="font-semibold text-slate-700">"Quota {paymentStatus.monthLabel} - {paymentStatus.member.name}"</strong>
                  </p>
                </div>
              </div>

              {/* Actions Footer */}
              <div className="shrink-0 pt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-2.5">
                {paymentStatus.isPendingVerification ? (
                  <div className="flex-1 bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs py-3 px-3 rounded-xl flex items-center justify-between gap-1.5 shadow-xs">
                    <span className="flex items-center gap-1.5">
                      <span>⏳</span> Notifica Inviata - In Attesa Admin
                    </span>
                    <button
                      type="button"
                      disabled={paymentInProgress}
                      onClick={() => handleDirectConfirmBankTransfer(paymentStatus.member, paymentStatus.ymKey)}
                      className="text-[10px] font-bold text-amber-950 underline hover:text-black cursor-pointer"
                    >
                      Reinvia
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={paymentInProgress}
                    onClick={() => handleDirectConfirmBankTransfer(paymentStatus.member, paymentStatus.ymKey)}
                    className="flex-1 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white font-bold text-xs sm:text-sm py-3.5 px-4 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer touch-manipulation active:scale-[0.98] min-h-[46px]"
                  >
                    {paymentInProgress ? (
                      <>
                        <span className="border-2 border-white border-t-transparent rounded-full w-4 h-4 animate-spin" />
                        <span>Invio notifica all'Admin...</span>
                      </>
                    ) : (
                      <>
                        <span className="text-base">🏦</span>
                        <span>Conferma Bonifico Effettuato</span>
                      </>
                    )}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setHasDismissedPaymentNotice(true)}
                  className="px-4 bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs py-3 rounded-xl transition-all border border-slate-200 cursor-pointer min-h-[46px]"
                >
                  {isBlocked ? 'Accedi Comunque' : 'Ignora'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Modal: ADD/EDIT EVENT FORM */}
      {showEventFormModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-xl border border-slate-200 p-6 space-y-4 animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display font-bold text-base text-slate-900 flex items-center gap-1.5">
                <Calendar className="w-5 h-5 text-emerald-600" />
                {editingEventId ? 'Modifica Evento' : 'Aggiungi Nuovo Evento'}
              </h3>
              <button 
                onClick={() => setShowEventFormModal(false)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleSaveEvent} className="space-y-4 text-left">
              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Titolo Evento *</label>
                <input
                  type="text"
                  required
                  placeholder="E.g., Aperitivo Benessere / Training Day"
                  value={eventFormTitle}
                  onChange={(e) => setEventFormTitle(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 outline-none font-medium"
                />
              </div>

              <div className="grid grid-cols-12 gap-2">
                <div className="col-span-6">
                  <label className="block text-xs font-bold text-slate-600 mb-1">Data *</label>
                  <input
                    type="date"
                    required
                    value={eventFormDate}
                    onChange={(e) => setEventFormDate(e.target.value)}
                    className="w-full text-xs sm:text-sm border border-slate-200 rounded-xl px-2 sm:px-3 py-2.5 focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 outline-none font-medium"
                  />
                </div>
                <div className="col-span-3">
                  <label className="block text-xs font-bold text-slate-600 mb-1" title="Ora Inizio">Inizio</label>
                  <input
                    type="time"
                    value={eventFormTime}
                    onChange={(e) => setEventFormTime(e.target.value)}
                    className="w-full text-xs sm:text-sm border border-slate-200 rounded-xl px-2 py-2.5 focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 outline-none font-medium"
                  />
                </div>
                <div className="col-span-3">
                  <label className="block text-xs font-bold text-slate-600 mb-1" title="Ora Fine">Fine</label>
                  <input
                    type="time"
                    value={eventFormEndTime}
                    onChange={(e) => setEventFormEndTime(e.target.value)}
                    className="w-full text-xs sm:text-sm border border-slate-200 rounded-xl px-2 py-2.5 focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 outline-none font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Luogo / Piattaforma</label>
                <input
                  type="text"
                  placeholder="E.g., Sede Club / Zoom"
                  value={eventFormLocation}
                  onChange={(e) => setEventFormLocation(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-xl px-3.5 py-2.5 focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 outline-none font-medium"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-600 mb-1">Descrizione / Dettagli</label>
                <textarea
                  rows={3}
                  placeholder="Inserisci dettagli utili, relatori o note..."
                  value={eventFormDescription}
                  onChange={(e) => setEventFormDescription(e.target.value)}
                  className="w-full text-sm border border-slate-200 rounded-xl p-3 focus:ring-2 focus:ring-emerald-500/25 focus:border-emerald-500 outline-none font-medium bg-white"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEventFormModal(false)}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2.5 rounded-xl transition-colors cursor-pointer"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  disabled={actionLoading || !eventFormTitle.trim() || !eventFormDate}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-sm flex items-center justify-center gap-1 cursor-pointer disabled:opacity-50"
                >
                  {actionLoading ? 'Salvataggio...' : 'Salva Evento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* PAYMENT PROCESSOR MODAL */}
      {isPaymentModalOpen && paymentTargetMember && paymentTargetMonth && (() => {
        const currentTargetQuota = paymentTargetMember.quotaAmount !== undefined ? paymentTargetMember.quotaAmount : quotaAmount;
        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-4 overflow-y-auto">
            <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-150 overflow-hidden animate-scale-up text-slate-800 my-auto max-h-[90vh] flex flex-col">
              {/* Modal Header */}
              <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <span className="text-xl">💳</span>
                  <div>
                    <h3 className="font-display font-extrabold text-sm tracking-wide">SBLOCCO QUOTA CLUB</h3>
                    <p className="text-[10px] text-slate-400 font-mono">Transazione Protetta</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsPaymentModalOpen(false)}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer text-sm font-bold w-8 h-8 rounded-full flex items-center justify-center"
                >
                  ✕
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-5 sm:p-6 space-y-4 flex-1 overflow-y-auto touch-pan-y" style={{ WebkitOverflowScrolling: 'touch' }}>
                {/* Member & Month Info Banner */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex justify-between items-center">
                  <div className="text-left space-y-0.5">
                    <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Socio Intestatario</span>
                    <span className="text-xs font-bold text-slate-700 block">{paymentTargetMember.name}</span>
                    <span className="text-[10px] text-slate-500 block">Mensilità: <strong className="font-semibold">{paymentTargetMonth}</strong></span>
                  </div>
                  <div className="bg-emerald-100 border border-emerald-200 text-emerald-800 px-3.5 py-2 rounded-xl text-center">
                    <span className="text-[10px] uppercase font-extrabold tracking-wider block opacity-70">Importo</span>
                    <span className="text-lg font-mono font-black block">€{currentTargetQuota}</span>
                  </div>
                </div>

                {errorMessage && (
                  <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
                    <span>⚠️</span>
                    <span>{errorMessage}</span>
                  </div>
                )}

              {/* Payment Details (Only IBAN) */}
              <div className="space-y-3.5">
                <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-150 space-y-2.5 text-left">
                  <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                    <span>🏦</span> Coordinate per il Bonifico Bancario
                  </h4>
                  
                  <div className="space-y-2 text-xs text-slate-600">
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
                      <span className="block text-[8px] text-slate-400 font-sans font-bold uppercase tracking-wider">Intestatario IBAN</span>
                      <strong className="text-slate-800 text-xs font-semibold block mt-0.5 select-all">{ibanHolder || "Lorenzo Wellness"}</strong>
                    </div>

                    <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
                      <span className="block text-[8px] text-slate-400 font-sans font-bold uppercase tracking-wider">IBAN per Bonifico</span>
                      <strong className="text-slate-800 text-xs font-mono font-bold block mt-0.5 select-all break-all">{iban || "IT00A0000000000000000000000"}</strong>
                    </div>

                    <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
                      <span className="block text-[8px] text-slate-400 font-sans font-bold uppercase tracking-wider">Causale Obbligatoria</span>
                      <strong className="text-slate-800 text-xs font-medium block mt-0.5 select-all">
                        "Quota {paymentTargetMonth} - {paymentTargetMember.name}"
                      </strong>
                    </div>
                  </div>
                </div>

                {/* Additional inputs: CRO / TRN and Notes */}
                <div className="space-y-2 text-left bg-white p-3 rounded-xl border border-slate-200 shadow-2xs">
                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-600">
                      Codice CRO / TRN o Estremi Bonifico (Consigliato)
                    </label>
                    <input
                      type="text"
                      value={paymentCro}
                      onChange={(e) => setPaymentCro(e.target.value)}
                      placeholder="Es: CRO 12345678901..."
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 font-mono outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[10px] font-bold text-slate-600">
                      Note per l'Amministratore (Opzionale)
                    </label>
                    <input
                      type="text"
                      value={paymentNotes}
                      onChange={(e) => setPaymentNotes(e.target.value)}
                      placeholder="Es: Bonifico effettuato da conto intestato a..."
                      className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg p-2 outline-none focus:ring-1 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                {/* Notice that admin must confirm before unlocking */}
                <div className="bg-amber-50 border border-amber-250 p-3 rounded-xl text-left flex items-start gap-2">
                  <span className="text-base leading-none mt-0.5">🔔</span>
                  <p className="text-[11px] text-amber-900 leading-snug">
                    <strong className="font-bold">Notifica di verifica:</strong> Cliccando su <strong>"Invia Notifica Bonifico all'Admin"</strong>, verrà inviata una segnalazione immediata all'amministratore che verificherà l'accredito contabile prima dello sblocco definitivo.
                  </p>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="bg-slate-50 p-4 sm:p-5 border-t border-slate-100 flex gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setIsPaymentModalOpen(false)}
                className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold py-3 rounded-xl transition-colors cursor-pointer min-h-[46px]"
              >
                Annulla
              </button>
              <button
                type="button"
                onClick={() => handleProcessPayment()}
                disabled={paymentInProgress}
                className="flex-1 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs font-bold py-3.5 px-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 touch-manipulation min-h-[46px]"
              >
                {paymentInProgress ? (
                  <>
                    <span className="border-2 border-white border-t-transparent rounded-full w-3.5 h-3.5 animate-spin" />
                    <span>Invio in corso...</span>
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Conferma e Notifica Admin</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )})}

      {/* Modal: UTILITY PAYMENT ("Paga Quota") */}
      {isUtilityPaymentModalOpen && (() => {
        const coachPaymentStatus = checkCoachPaymentStatus(currentCoachId);
        const linkedMember = members.find(m => m.coachId === currentCoachId);
        
        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-3 sm:p-4 animate-fade-in overflow-y-auto">
            <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-150 overflow-hidden animate-scale-up text-slate-800 my-auto max-h-[90vh] flex flex-col">
              {/* Modal Header */}
              <div className="bg-slate-900 text-white p-4 sm:p-5 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <span className="text-xl">💳</span>
                  <div>
                    <h3 className="font-display font-extrabold text-sm tracking-wide">PAGAMENTO QUOTA CLUB</h3>
                    <p className="text-[10px] text-slate-400 font-mono">Dettagli e Notifica Bonifico</p>
                  </div>
                </div>
                <button
                  onClick={() => setIsUtilityPaymentModalOpen(false)}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer text-sm font-bold w-8 h-8 rounded-full flex items-center justify-center"
                >
                  ✕
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-5 sm:p-6 space-y-4 text-left flex-1 overflow-y-auto touch-pan-y" style={{ WebkitOverflowScrolling: 'touch' }}>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Coordinate bancarie ufficiali per il versamento della quota mensile del club (€{linkedMember?.quotaAmount !== undefined ? linkedMember.quotaAmount : quotaAmount}):
                </p>

                {coachPaymentStatus?.isPendingVerification && (
                  <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-250 text-amber-900 text-xs space-y-1 animate-fade-in">
                    <div className="font-bold flex items-center gap-1.5">
                      <span>⏳</span> Segnalazione bonifico già inviata
                    </div>
                    <p className="text-[11px] text-amber-800 leading-relaxed font-normal">
                      Hai già inviato la segnalazione del bonifico per la quota di {coachPaymentStatus.monthLabel}. L'amministratore è stato notificato e sbloccherà il profilo non appena verificato l'accredito contabile.
                    </p>
                  </div>
                )}

                <div className="space-y-3 animate-fade-in">
                  <div className="bg-slate-50/70 p-4 rounded-2xl border border-slate-150 space-y-2.5">
                    <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
                      <span className="block text-[8px] text-slate-400 font-sans font-bold uppercase tracking-wider">Intestatario IBAN</span>
                      <strong className="text-slate-800 text-xs font-semibold block mt-0.5 select-all">{ibanHolder || "Lorenzo Wellness"}</strong>
                    </div>

                    <div className="bg-white p-2.5 rounded-xl border border-slate-200 shadow-2xs">
                      <span className="block text-[8px] text-slate-400 font-sans font-bold uppercase tracking-wider">IBAN per Bonifico Bancario</span>
                      <strong className="text-slate-800 text-xs font-mono font-bold block mt-0.5 select-all break-all">{iban || "IT00A0000000000000000000000"}</strong>
                    </div>
                  </div>

                  <div className="bg-amber-50 p-3 rounded-xl border border-amber-200 text-[11px] text-amber-900 leading-relaxed">
                    <strong className="font-bold">Causale bonifico:</strong> Inserisci il tuo <em>Nome e Cognome</em> e il <em>Mese di riferimento</em>.
                    Una volta effettuato il bonifico, clicca su <strong>"Conferma Bonifico all'Admin"</strong> qui sotto per inviare immediatamente la notifica all'amministrazione.
                  </div>
                </div>
              </div>

              {/* Modal Footer with Actions */}
              <div className="bg-slate-50 p-4 sm:p-5 border-t border-slate-100 flex gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsUtilityPaymentModalOpen(false)}
                  className="px-4 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-xl transition-colors cursor-pointer min-h-[46px]"
                >
                  Chiudi
                </button>
                {linkedMember && (
                  coachPaymentStatus?.isPendingVerification ? (
                    <div className="flex-1 bg-amber-100 text-amber-900 border border-amber-300 font-bold text-xs py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 shadow-xs">
                      <span>⏳</span> Notifica Inviata all'Admin
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={paymentInProgress}
                      onClick={() => {
                        const targetMonthKey = coachPaymentStatus?.ymKey || `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
                        handleDirectConfirmBankTransfer(linkedMember, targetMonthKey);
                      }}
                      className="flex-1 bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800 text-white text-xs sm:text-sm font-bold py-3 px-4 rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer touch-manipulation min-h-[46px] disabled:opacity-50"
                    >
                      {paymentInProgress ? (
                        <>
                          <span className="border-2 border-white border-t-transparent rounded-full w-4 h-4 animate-spin" />
                          <span>Invio in corso...</span>
                        </>
                      ) : (
                        <>
                          <span className="text-base">🏦</span>
                          <span>Conferma Bonifico all'Admin</span>
                        </>
                      )}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>
        );
      })()}

      {/* Modal: ANNUAL EARNINGS BREAKDOWN */}
      {isAnnualBreakdownOpen && activeCoach && (() => {
        const ITALIAN_MONTHS = [
          'Gennaio', 'Febbraio', 'Marzo', 'Aprile', 'Maggio', 'Giugno',
          'Luglio', 'Agosto', 'Settembre', 'Ottobre', 'Novembre', 'Dicembre'
        ];

        const activeCoachId = activeCoach?.id;
        const currentYearStr = selectedYear.toString();

        const annualEarningsSum = activeCoachId
          ? earnings
              .filter(e => e.coachId === activeCoachId && e.date.startsWith(currentYearStr))
              .reduce((sum, e) => sum + e.amount, 0)
          : 0;

        const annualChequesSum = activeCoachId
          ? cheques
              .filter(c => c.coachId === activeCoachId && c.yearMonth.startsWith(currentYearStr))
              .reduce((sum, c) => sum + c.amount, 0)
          : 0;

        const accumulatedYearTotal = annualEarningsSum + annualChequesSum;
        
        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl border border-slate-150 overflow-hidden animate-scale-up text-slate-800 flex flex-col max-h-[90vh]">
              {/* Modal Header */}
              <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-xl">📊</span>
                  <div className="text-left">
                    <h3 className="font-display font-extrabold text-sm tracking-wide uppercase">Riepilogo Guadagni Annuali</h3>
                    <p className="text-[10px] text-slate-400 font-medium">Coach: <strong className="text-white">{activeCoach.name}</strong></p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setIsAnnualBreakdownOpen(false);
                    setEditingChequeMonth(null);
                  }}
                  className="text-slate-400 hover:text-white transition-colors cursor-pointer text-sm font-bold"
                >
                  ✕
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 overflow-y-auto space-y-5 flex-1">
                {/* Annual summary widget */}
                <div className="bg-emerald-650 bg-emerald-600 text-white p-5 rounded-2xl flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="text-left">
                    <span className="text-[10px] uppercase font-extrabold tracking-wider opacity-80 block">Totale Guadagno Lordo ({selectedYear})</span>
                    <span className="text-2xl font-display font-black block mt-0.5">€ {accumulatedYearTotal.toFixed(2)}</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-white/10 px-3 py-1.5 rounded-lg border border-white/10 text-left">
                      <span className="block opacity-75 text-[9px] font-bold uppercase">Trattamenti</span>
                      <strong className="font-mono font-black">€ {annualEarningsSum.toFixed(2)}</strong>
                    </div>
                    <div className="bg-white/10 px-3 py-1.5 rounded-lg border border-white/10 text-left">
                      <span className="block opacity-75 text-[9px] font-bold uppercase">Assegni</span>
                      <strong className="font-mono font-black">€ {annualChequesSum.toFixed(2)}</strong>
                    </div>
                  </div>
                </div>

                {/* Year Selector */}
                <div className="flex items-center justify-between bg-slate-50 p-2 rounded-2xl border border-slate-100">
                  <button 
                    type="button"
                    onClick={() => {
                      setSelectedYear(prev => prev - 1);
                      setEditingChequeMonth(null);
                    }}
                    className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors font-bold text-xs cursor-pointer text-slate-750"
                  >
                    ◀ {selectedYear - 1}
                  </button>
                  <span className="font-display font-black text-base text-slate-800">{selectedYear}</span>
                  <button 
                    type="button"
                    onClick={() => {
                      setSelectedYear(prev => prev + 1);
                      setEditingChequeMonth(null);
                    }}
                    className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl hover:bg-slate-100 transition-colors font-bold text-xs cursor-pointer text-slate-750"
                  >
                    {selectedYear + 1} ▶
                  </button>
                </div>

                {/* Months detailed list */}
                <div className="space-y-2.5">
                  {ITALIAN_MONTHS.map((monthName, idx) => {
                    const monthNum = String(idx + 1).padStart(2, '0');
                    const yearMonthStr = `${selectedYear}-${monthNum}`;

                    // Work logs and Cheques for this coach & month
                    const monthLogsVal = earnings
                      .filter(e => e.coachId === activeCoach.id && e.date.startsWith(yearMonthStr))
                      .reduce((sum, e) => sum + e.amount, 0);

                    const monthSkinVal = earnings
                      .filter(e => e.coachId === activeCoach.id && e.date.startsWith(yearMonthStr) && e.type === 'skin')
                      .reduce((sum, e) => sum + e.amount, 0);

                    const monthCorpoVal = earnings
                      .filter(e => e.coachId === activeCoach.id && e.date.startsWith(yearMonthStr) && e.type === 'corpo')
                      .reduce((sum, e) => sum + e.amount, 0);

                    const monthChequeVal = cheques
                      .filter(c => c.coachId === activeCoach.id && c.yearMonth === yearMonthStr)
                      .reduce((sum, c) => sum + c.amount, 0);

                    const monthTotalVal = monthLogsVal + monthChequeVal;
                    const isEditing = editingChequeMonth === yearMonthStr;

                    return (
                      <div 
                        key={yearMonthStr} 
                        className="bg-white border border-slate-150 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-3xs hover:bg-slate-50/40 transition-colors"
                      >
                        {/* Month Info */}
                        <div className="text-left">
                          <h4 className="font-display font-black text-sm text-slate-800">
                            {monthName}
                          </h4>
                          <div className="flex gap-2.5 mt-1 text-[10px] font-medium text-slate-400">
                            <span>🧴 Viso: <strong className="text-slate-600 font-bold">€{monthSkinVal.toFixed(2)}</strong></span>
                            <span>•</span>
                            <span>📊 Corpo: <strong className="text-slate-600 font-bold">€{monthCorpoVal.toFixed(2)}</strong></span>
                            <span>•</span>
                            <span>💼 Trattamenti: <strong className="text-slate-700 font-extrabold">€{monthLogsVal.toFixed(2)}</strong></span>
                          </div>
                        </div>

                        {/* Interactive Cheque Input & Total */}
                        <div className="flex items-center justify-between sm:justify-end gap-6 border-t sm:border-t-0 pt-3 sm:pt-0 border-slate-100">
                          {/* Cheque Bonus Box */}
                          <div className="bg-slate-50/50 border border-slate-150 rounded-xl px-3 py-2 flex flex-col justify-center text-left min-w-[160px]">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tight block">Importo Assegno</span>
                            {isEditing ? (
                              <div className="flex items-center gap-1.5 mt-1.5">
                                <div className="relative">
                                  <span className="absolute left-1.5 top-1/2 -translate-y-1/2 text-[10px] font-bold text-slate-400">€</span>
                                  <input
                                    type="number"
                                    value={chequeInputAmount}
                                    onChange={(e) => setChequeInputAmount(e.target.value)}
                                    className="w-16 pl-4 pr-1 py-0.5 bg-white border border-slate-200 rounded text-xs font-black text-slate-800 outline-none focus:ring-1 focus:ring-emerald-500"
                                    placeholder="0"
                                    step="0.01"
                                    min="0"
                                    autoFocus
                                  />
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const val = parseFloat(chequeInputAmount);
                                    handleSaveCheque(yearMonthStr, isNaN(val) ? 0 : val);
                                  }}
                                  disabled={isSavingCheque}
                                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-[9px] font-black px-1.5 py-1 rounded transition-colors cursor-pointer"
                                >
                                  OK
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setEditingChequeMonth(null)}
                                  className="bg-slate-200 hover:bg-slate-300 text-slate-600 text-[9px] font-bold px-1.5 py-1 rounded transition-colors cursor-pointer"
                                >
                                  X
                                </button>
                              </div>
                            ) : (
                              <div className="flex items-center gap-2 mt-0.5">
                                <span className="text-xs font-black text-emerald-800">
                                  € {monthChequeVal.toFixed(2)}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingChequeMonth(yearMonthStr);
                                    setChequeInputAmount(monthChequeVal > 0 ? monthChequeVal.toString() : '');
                                  }}
                                  className="text-[9.5px] font-bold text-emerald-600 hover:text-emerald-700 hover:underline cursor-pointer"
                                >
                                  ✏️ Modifica
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Final Row Total */}
                          <div className="text-right min-w-[80px]">
                            <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tight block">Totale</span>
                            <span className="text-sm font-black text-slate-900 block mt-0.5">
                              € {monthTotalVal.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Modal Footer */}
              <div className="bg-slate-50 p-5 border-t border-slate-100 flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setIsAnnualBreakdownOpen(false);
                    setEditingChequeMonth(null);
                  }}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-all cursor-pointer"
                >
                  Chiudi Dettaglio
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Modal: CONTACTS DATABASE */}
      {isContactsDbOpen && (() => {
        const activeCoach = coaches.find(c => c.id === currentCoachId);
        if (!activeCoach) return null;

        // Compute available treatment months from contacts' skinDate
        const availableSkinMonthsList: { ymKey: string; label: string; count: number }[] = [];
        let withoutDateCount = 0;
        const monthCountMap: { [ymKey: string]: { label: string; count: number } } = {};

        contacts.forEach(c => {
          if (!c.skinDate || !c.skinDate.trim()) {
            withoutDateCount++;
            return;
          }
          const clean = c.skinDate.trim();
          let ym = '';
          let label = '';
          const match = clean.match(/^(\d{4})-(\d{2})/);
          if (match) {
            ym = `${match[1]}-${match[2]}`;
            const year = parseInt(match[1], 10);
            const month = parseInt(match[2], 10);
            const d = new Date(year, month - 1, 1);
            const rawLabel = d.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
            label = rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1);
          } else {
            const d = new Date(clean);
            if (!isNaN(d.getTime())) {
              ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
              const rawLabel = d.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' });
              label = rawLabel.charAt(0).toUpperCase() + rawLabel.slice(1);
            } else {
              withoutDateCount++;
              return;
            }
          }

          if (!monthCountMap[ym]) {
            monthCountMap[ym] = { label, count: 0 };
          }
          monthCountMap[ym].count++;
        });

        Object.keys(monthCountMap)
          .sort((a, b) => b.localeCompare(a))
          .forEach(k => {
            availableSkinMonthsList.push({ ymKey: k, label: monthCountMap[k].label, count: monthCountMap[k].count });
          });

        // Compute interest counts for filters
        const evaluationCount = contacts.filter(c => c.evaluation).length;
        const activityInfoCount = contacts.filter(c => c.activityInfo).length;
        const sportCount = contacts.filter(c => c.sport).length;
        const smartboxCount = contacts.filter(c => c.smartboxTagliando).length;
        const hasAnyInterestCount = contacts.filter(c => c.evaluation || c.activityInfo || c.sport || c.smartboxTagliando).length;
        const noneInterestCount = contacts.filter(c => !c.evaluation && !c.activityInfo && !c.sport && !c.smartboxTagliando).length;

        // Filter contacts by tab, month, interest, and search query
        const filteredContacts = contacts.filter(c => {
          // 1. Tab filter
          if (contactsTabFilter === 'urgent') {
            if (!c.hasReminder || !c.reminderDate || c.reminderCompleted) return false;
            const today = new Date();
            today.setHours(0, 0, 0, 0);
            const target = new Date(c.reminderDate + 'T00:00:00');
            const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
            if (diffDays > 0) return false; // not today or overdue
          } else if (contactsTabFilter === 'reminders') {
            if (!c.hasReminder || !c.reminderDate || c.reminderCompleted) return false;
          } else if (contactsTabFilter === 'completed') {
            if (!c.hasReminder || !c.reminderCompleted) return false;
          }

          // 2. Month of treatment (skinDate) filter
          if (selectedSkinMonthFilter !== 'all') {
            if (selectedSkinMonthFilter === 'none') {
              if (c.skinDate && c.skinDate.trim()) return false;
            } else {
              if (!c.skinDate || !c.skinDate.trim()) return false;
              const clean = c.skinDate.trim();
              let ym = '';
              const match = clean.match(/^(\d{4})-(\d{2})/);
              if (match) {
                ym = `${match[1]}-${match[2]}`;
              } else {
                const d = new Date(clean);
                if (!isNaN(d.getTime())) {
                  ym = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                }
              }
              if (ym !== selectedSkinMonthFilter) return false;
            }
          }

          // 3. Interest checkbox filter
          if (selectedInterestFilter !== 'all') {
            if (selectedInterestFilter === 'evaluation' && !c.evaluation) return false;
            if (selectedInterestFilter === 'activityInfo' && !c.activityInfo) return false;
            if (selectedInterestFilter === 'sport' && !c.sport) return false;
            if (selectedInterestFilter === 'smartboxTagliando' && !c.smartboxTagliando) return false;
            if (selectedInterestFilter === 'has_any' && !(c.evaluation || c.activityInfo || c.sport || c.smartboxTagliando)) return false;
            if (selectedInterestFilter === 'none' && (c.evaluation || c.activityInfo || c.sport || c.smartboxTagliando)) return false;
          }

          // 4. Search query
          if (!searchContactQuery.trim()) return true;
          const query = searchContactQuery.toLowerCase();
          return (
            c.contactName.toLowerCase().includes(query) ||
            (c.phone && String(c.phone).toLowerCase().includes(query)) ||
            (c.productsPurchased && c.productsPurchased.toLowerCase().includes(query)) ||
            (c.notes && c.notes.toLowerCase().includes(query)) ||
            (c.reminderNote && c.reminderNote.toLowerCase().includes(query)) ||
            ((query.includes('smartbox') || query.includes('tagliando')) && c.smartboxTagliando)
          );
        });

        const activeMonthLabel = selectedSkinMonthFilter === 'all' 
          ? '' 
          : selectedSkinMonthFilter === 'none' 
          ? 'Senza data' 
          : availableSkinMonthsList.find(m => m.ymKey === selectedSkinMonthFilter)?.label || selectedSkinMonthFilter;

        const activeInterestLabel = 
          selectedInterestFilter === 'evaluation' ? 'Valutazione' :
          selectedInterestFilter === 'activityInfo' ? 'Info Attività' :
          selectedInterestFilter === 'sport' ? 'Sport' :
          selectedInterestFilter === 'smartboxTagliando' ? 'Tagliando Smartbox' :
          selectedInterestFilter === 'has_any' ? 'Almeno un interesse' : 
          selectedInterestFilter === 'none' ? 'Nessun interesse' : '';

        const hasActiveFilters = selectedSkinMonthFilter !== 'all' || selectedInterestFilter !== 'all' || searchContactQuery.trim() !== '' || contactsTabFilter !== 'all';

        const activeFiltersCount = 
          (selectedSkinMonthFilter !== 'all' ? 1 : 0) + 
          (selectedInterestFilter !== 'all' ? 1 : 0) + 
          (contactsTabFilter !== 'all' ? 1 : 0) + 
          (searchContactQuery.trim() !== '' ? 1 : 0);

        // Content of the form
        const renderContactForm = () => (
          <div className="bg-slate-50 p-3.5 sm:p-5 rounded-2xl border border-slate-200 shadow-3xs text-left h-full flex flex-col overflow-hidden">
            <div className="flex items-center justify-between mb-3 shrink-0 pb-2 border-b border-slate-200/80">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    handleCancelContactEdit();
                    setMobileContactsTab('list');
                  }}
                  className="lg:hidden px-2.5 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-xl transition-colors cursor-pointer text-xs font-extrabold flex items-center gap-1 shadow-3xs"
                  title="Torna all'elenco contatti"
                >
                  <ChevronLeft className="w-4 h-4" />
                  <span>Elenco</span>
                </button>
                <h4 className="text-xs sm:text-sm font-black text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
                  {editingContactId ? '✏️ Modifica Contatto' : '➕ Nuovo Contatto'}
                </h4>
              </div>
              {editingContactId ? (
                <span className="text-[10px] font-bold text-amber-700 bg-amber-100 border border-amber-200 px-2 py-0.5 rounded-full">
                  In Modifica
                </span>
              ) : (
                <span className="text-[10px] font-bold text-slate-500 bg-white border border-slate-200 px-2 py-0.5 rounded-full hidden sm:inline">
                  Nuova Scheda
                </span>
              )}
            </div>
            
            <form onSubmit={handleSaveContact} className="flex-1 min-h-0 overflow-y-auto overscroll-contain pr-1 space-y-3.5 touch-pan-y">
              {/* Name */}
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 tracking-wider mb-1">
                  Nome Contatto *
                </label>
                <input
                  type="text"
                  required
                  value={newContactName}
                  onChange={(e) => setNewContactName(e.target.value)}
                  placeholder="es. Mario Rossi"
                  className="w-full text-xs font-semibold p-2.5 bg-white border border-slate-250 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800"
                />
              </div>

              {/* Cellulare */}
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 tracking-wider mb-1">
                  Cellulare (WhatsApp)
                </label>
                <input
                  type="tel"
                  value={newContactPhone}
                  onChange={(e) => setNewContactPhone(e.target.value)}
                  placeholder="es. +39 340 123 4567"
                  className="w-full text-xs font-semibold p-2.5 bg-white border border-slate-250 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800"
                />
              </div>

              {/* Skin Date (Mese/Data Trattamento Effettuato) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block text-[10px] font-bold uppercase text-slate-500 tracking-wider">
                    Data Trattamento (Skin)
                  </label>
                  {newContactSkinDate && (() => {
                    const match = newContactSkinDate.match(/^(\d{4})-(\d{2})/);
                    if (match) {
                      const d = new Date(parseInt(match[1], 10), parseInt(match[2], 10) - 1, 1);
                      return (
                        <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded capitalize">
                          {d.toLocaleDateString('it-IT', { month: 'long', year: 'numeric' })}
                        </span>
                      );
                    }
                    return null;
                  })()}
                </div>
                <input
                  type="date"
                  value={newContactSkinDate}
                  onChange={(e) => setNewContactSkinDate(e.target.value)}
                  className="w-full text-xs font-semibold p-2.5 bg-white border border-slate-250 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800"
                />
              </div>

              {/* Checkboxes Group: Interessi */}
              <div className="bg-white p-3 rounded-xl border border-slate-200 space-y-2.5">
                <span className="block text-[10px] font-black uppercase text-slate-400 tracking-wider">
                  Spunte di Interesse
                </span>
                
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-750 flex items-center gap-2 cursor-pointer select-none">
                    <span>📊</span> Valutazione
                  </label>
                  <input
                    type="checkbox"
                    checked={newContactEvaluation}
                    onChange={(e) => setNewContactEvaluation(e.target.checked)}
                    className="w-4.5 h-4.5 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-750 flex items-center gap-2 cursor-pointer select-none">
                    <span>ℹ️</span> Info Attività
                  </label>
                  <input
                    type="checkbox"
                    checked={newContactActivityInfo}
                    onChange={(e) => setNewContactActivityInfo(e.target.checked)}
                    className="w-4.5 h-4.5 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-750 flex items-center gap-2 cursor-pointer select-none">
                    <span>🏃</span> Sport
                  </label>
                  <input
                    type="checkbox"
                    checked={newContactSport}
                    onChange={(e) => setNewContactSport(e.target.checked)}
                    className="w-4.5 h-4.5 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300 cursor-pointer"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-750 flex items-center gap-2 cursor-pointer select-none">
                    <span>🎁</span> Tagliando Smartbox
                  </label>
                  <input
                    type="checkbox"
                    checked={newContactSmartboxTagliando}
                    onChange={(e) => setNewContactSmartboxTagliando(e.target.checked)}
                    className="w-4.5 h-4.5 rounded text-emerald-600 focus:ring-emerald-500 border-slate-300 cursor-pointer"
                  />
                </div>
              </div>

              {/* Products */}
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 tracking-wider mb-1">
                  Prodotti Acquistati
                </label>
                <textarea
                  rows={2}
                  value={newContactProducts}
                  onChange={(e) => setNewContactProducts(e.target.value)}
                  placeholder="es. Formula 1, Aloe, Infuso"
                  className="w-full text-xs font-semibold p-2 bg-white border border-slate-250 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800 resize-none"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 tracking-wider mb-1">
                  Note / Dettagli
                </label>
                <textarea
                  rows={2}
                  value={newContactNotes}
                  onChange={(e) => setNewContactNotes(e.target.value)}
                  placeholder="es. Preferenze, prossimi appuntamenti..."
                  className="w-full text-xs font-semibold p-2 bg-white border border-slate-250 rounded-xl focus:ring-2 focus:ring-emerald-500 outline-none text-slate-800 resize-none"
                />
              </div>

              {/* Personal Reminder / Follow-Up Section */}
              <div className="bg-gradient-to-br from-amber-50/70 via-orange-50/40 to-amber-50/30 p-3 rounded-2xl border border-amber-200 shadow-3xs space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-slate-800 flex items-center gap-2 cursor-pointer select-none">
                    <span className="text-base">🔔</span>
                    <span>Imposta Promemoria</span>
                  </label>
                  <input
                    type="checkbox"
                    checked={newContactHasReminder}
                    onChange={(e) => {
                      const checked = e.target.checked;
                      setNewContactHasReminder(checked);
                      if (checked && !newContactReminderDate) {
                        const d = new Date();
                        d.setDate(d.getDate() + (newContactReminderDays || 7));
                        setNewContactReminderDate(d.toISOString().split('T')[0]);
                      }
                    }}
                    className="w-4.5 h-4.5 rounded text-amber-600 focus:ring-amber-500 border-amber-300 cursor-pointer"
                  />
                </div>

                {newContactHasReminder && (
                  <div className="space-y-2.5 pt-1 border-t border-amber-200/60 animate-fade-in text-left">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[10px] font-bold uppercase text-slate-600 tracking-wider">
                          Giorni da oggi
                        </label>
                        <span className="text-[10px] font-extrabold text-amber-700 bg-amber-100/70 px-2 py-0.5 rounded-md">
                          {newContactReminderDays} gg
                        </span>
                      </div>

                      {/* Preset quick buttons */}
                      <div className="grid grid-cols-5 gap-1 mb-1.5">
                        {[3, 7, 14, 21, 30].map((days) => {
                          const isSelected = newContactReminderDays === days;
                          return (
                            <button
                              key={days}
                              type="button"
                              onClick={() => {
                                setNewContactReminderDays(days);
                                const d = new Date();
                                d.setDate(d.getDate() + days);
                                setNewContactReminderDate(d.toISOString().split('T')[0]);
                              }}
                              className={`py-1 px-0.5 rounded-lg text-[9px] font-black transition-all cursor-pointer border text-center ${
                                isSelected
                                  ? 'bg-amber-500 text-white border-amber-600 shadow-2xs'
                                  : 'bg-white text-slate-700 hover:bg-amber-100/60 border-amber-200'
                              }`}
                            >
                              {days} gg
                            </button>
                          );
                        })}
                      </div>

                      {/* Custom Days & Date Preview */}
                      <div className="grid grid-cols-2 gap-1.5 bg-white p-2 rounded-xl border border-amber-200">
                        <div>
                          <span className="block text-[9px] font-bold uppercase text-slate-400">Giorni</span>
                          <input
                            type="number"
                            min="1"
                            max="365"
                            value={newContactReminderDays || ''}
                            onChange={(e) => {
                              const val = parseInt(e.target.value, 10);
                              const days = isNaN(val) ? 0 : val;
                              setNewContactReminderDays(days);
                              if (days > 0) {
                                const d = new Date();
                                d.setDate(d.getDate() + days);
                                setNewContactReminderDate(d.toISOString().split('T')[0]);
                              }
                            }}
                            className="w-full text-xs font-bold p-1 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-amber-500 text-slate-800 font-mono"
                          />
                        </div>

                        <div>
                          <span className="block text-[9px] font-bold uppercase text-slate-400">Data</span>
                          <input
                            type="date"
                            value={newContactReminderDate}
                            onChange={(e) => {
                              const dateStr = e.target.value;
                              setNewContactReminderDate(dateStr);
                              if (dateStr) {
                                const today = new Date();
                                today.setHours(0, 0, 0, 0);
                                const chosen = new Date(dateStr + 'T00:00:00');
                                const diff = Math.round((chosen.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                                if (diff >= 0) setNewContactReminderDays(diff);
                              }
                            }}
                            className="w-full text-[11px] font-bold p-1 bg-slate-50 border border-slate-200 rounded-lg outline-none focus:ring-1 focus:ring-amber-500 text-slate-800 font-mono"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Reminder note */}
                    <div>
                      <label className="block text-[10px] font-bold uppercase text-slate-600 tracking-wider mb-1">
                        Oggetto Promemoria
                      </label>
                      <input
                        type="text"
                        value={newContactReminderNote}
                        onChange={(e) => setNewContactReminderNote(e.target.value)}
                        placeholder="es. Follow-up feedback"
                        className="w-full text-xs font-semibold p-1.5 bg-white border border-amber-200 rounded-xl focus:ring-2 focus:ring-amber-500 outline-none text-slate-800"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Submit Buttons */}
              <div className="flex gap-2 pt-1 shrink-0">
                <button
                  type="submit"
                  disabled={isSavingContact}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold py-2.5 rounded-xl transition-all shadow-2xs cursor-pointer disabled:opacity-50"
                >
                  {isSavingContact ? 'Salvataggio...' : (editingContactId ? 'Salva Modifiche' : 'Aggiungi Contatto')}
                </button>
                {editingContactId && (
                  <button
                    type="button"
                    onClick={handleCancelContactEdit}
                    className="px-3 bg-slate-200 hover:bg-slate-300 text-slate-600 text-xs font-bold rounded-xl transition-all cursor-pointer"
                  >
                    Annulla
                  </button>
                )}
              </div>
            </form>
          </div>
        );

        // Content of right column: Table & Controls
        const renderContactsTableAndFilters = () => (
          <div className="flex-1 min-w-0 bg-white rounded-2xl border border-slate-200/90 shadow-xs flex flex-col h-full overflow-hidden p-3 sm:p-5">
            {/* Mobile Top Navigation & Quick Add */}
            <div className="lg:hidden flex items-center justify-between gap-2 pb-2.5 mb-2 border-b border-slate-200/80 shrink-0">
              <div className="flex items-center gap-2">
                <span className="text-xs font-black text-slate-800 uppercase tracking-wide">
                  📋 Archivio Contatti
                </span>
                <span className="text-[10px] font-black bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-full">
                  {filteredContacts.length}
                </span>
              </div>

              <button
                type="button"
                onClick={() => {
                  handleCancelContactEdit();
                  setMobileContactsTab('form');
                }}
                className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-black px-3.5 py-1.5 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-2xs"
              >
                <Plus className="w-4 h-4" />
                <span>Nuovo Contatto</span>
              </button>
            </div>

            {/* Urgent Reminders Notice Banner (Compact & Dismissable) */}
            {urgentReminders.length > 0 && !isUrgentBannerDismissed && (
              <div className="bg-rose-50 border border-rose-200/90 px-3 py-1.5 rounded-xl flex items-center justify-between gap-2 text-left mb-2 shrink-0 animate-fade-in shadow-3xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-sm shrink-0">🚨</span>
                  <span className="text-xs font-black text-rose-900 truncate">
                    {urgentReminders.length} {urgentReminders.length === 1 ? 'promemoria in scadenza oggi' : 'promemoria in scadenza oggi'}!
                  </span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => setContactsTabFilter('urgent')}
                    className="bg-rose-600 hover:bg-rose-700 text-white text-[10px] font-extrabold px-2.5 py-1 rounded-lg transition-all cursor-pointer shadow-3xs"
                  >
                    Filtra Urgenze
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsUrgentBannerDismissed(true)}
                    className="text-rose-400 hover:text-rose-700 p-1 rounded-md cursor-pointer text-xs"
                    title="Nascondi avviso"
                  >
                    ✕
                  </button>
                </div>
              </div>
            )}

            {/* COMPACT TOP TOOLBAR: Sleek, Space-Saving Bar with Openable Filter Window */}
            <div className="bg-slate-50 p-2 sm:p-2.5 rounded-2xl border border-slate-200/90 shrink-0 space-y-1.5">
              <div className="flex items-center justify-between gap-2 flex-wrap sm:flex-nowrap">
                {/* Left: Compact Quick Search & Finestrella Filtri Trigger */}
                <div className="flex items-center gap-2 flex-1 min-w-[200px]">
                  {/* Quick Search Input */}
                  <div className="relative flex-1 max-w-xs">
                    <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-xs pointer-events-none">
                      🔍
                    </span>
                    <input
                      type="text"
                      value={searchContactQuery}
                      onChange={(e) => setSearchContactQuery(e.target.value)}
                      placeholder="Cerca contatto..."
                      className="w-full pl-8 pr-7 py-1.5 bg-white border border-slate-250 rounded-xl text-xs font-semibold outline-none focus:ring-2 focus:ring-emerald-500 text-slate-800 shadow-3xs placeholder:text-slate-400"
                    />
                    {searchContactQuery && (
                      <button
                        type="button"
                        onClick={() => setSearchContactQuery('')}
                        className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs font-bold p-0.5 cursor-pointer"
                        title="Cancella ricerca"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  {/* Pulsante Finestrella Filtri Apribile */}
                  <button
                    type="button"
                    onClick={() => setIsContactsFilterModalOpen(true)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 shrink-0 border shadow-3xs ${
                      hasActiveFilters
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white border-emerald-700 ring-2 ring-emerald-300'
                        : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-250'
                    }`}
                    title="Apri finestra filtri (mese trattamento, spunte d'interesse, promemoria)"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>Filtri</span>
                    {activeFiltersCount > 0 && (
                      <span className={`text-[10px] font-black px-1.5 py-0.2 rounded-full ${
                        hasActiveFilters ? 'bg-white text-emerald-800' : 'bg-emerald-600 text-white'
                      }`}>
                        {activeFiltersCount}
                      </span>
                    )}
                  </button>

                  {/* Quick Reset Button if active */}
                  {hasActiveFilters && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedSkinMonthFilter('all');
                        setSelectedInterestFilter('all');
                        setSearchContactQuery('');
                        setContactsTabFilter('all');
                      }}
                      className="px-2 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 shrink-0"
                      title="Azzera tutti i filtri"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span className="hidden sm:inline text-[11px]">Azzera</span>
                    </button>
                  )}
                </div>

                {/* Right: View Mode Switcher & Contacts Counter */}
                <div className="flex items-center gap-2 shrink-0 ml-auto">
                  {/* View Mode Switcher (Cards vs Table) */}
                  <div className="flex items-center bg-slate-200/80 p-0.5 rounded-lg border border-slate-300/50">
                    <button
                      type="button"
                      onClick={() => setContactsViewMode('cards')}
                      className={`px-2 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                        contactsViewMode === 'cards'
                          ? 'bg-white text-slate-900 shadow-3xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                      title="Vista a schede touch"
                    >
                      <span>📱</span>
                      <span className="hidden xs:inline">Schede</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setContactsViewMode('table')}
                      className={`px-2 py-1 rounded-md text-[11px] font-bold transition-all cursor-pointer flex items-center gap-1 ${
                        contactsViewMode === 'table'
                          ? 'bg-white text-slate-900 shadow-3xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                      title="Vista a tabella completa"
                    >
                      <span>📊</span>
                      <span className="hidden xs:inline">Tabella</span>
                    </button>
                  </div>

                  <div className="text-[11px] font-black text-slate-600 bg-white px-2.5 py-1 rounded-xl border border-slate-200 shrink-0">
                    <span>{filteredContacts.length}</span>
                    <span className="text-slate-400 font-semibold"> / {contacts.length}</span>
                  </div>
                </div>
              </div>

              {/* Active Filter Badges summary (slim single line, only visible if filters are active) */}
              {hasActiveFilters && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-200/60 text-[10px]">
                  <span className="font-black uppercase text-slate-400 tracking-wider text-[9px] mr-0.5">
                    Filtri attivi:
                  </span>

                  {contactsTabFilter !== 'all' && (
                    <span className="inline-flex items-center gap-1 bg-amber-50 text-amber-900 border border-amber-200 rounded-lg px-2 py-0.5 font-bold">
                      <span>
                        {contactsTabFilter === 'urgent' ? '⚠️ Urgenze' :
                         contactsTabFilter === 'reminders' ? '🔔 Con Promemoria' : '✅ Completati'}
                      </span>
                      <button 
                        type="button" 
                        onClick={() => setContactsTabFilter('all')}
                        className="hover:text-amber-950 font-black cursor-pointer text-xs ml-0.5"
                      >
                        ✕
                      </button>
                    </span>
                  )}

                  {selectedSkinMonthFilter !== 'all' && (
                    <span className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg px-2 py-0.5 font-bold">
                      <span>📅 Mese: {activeMonthLabel}</span>
                      <button 
                        type="button" 
                        onClick={() => setSelectedSkinMonthFilter('all')}
                        className="hover:text-emerald-950 font-black cursor-pointer text-xs ml-0.5"
                      >
                        ✕
                      </button>
                    </span>
                  )}

                  {selectedInterestFilter !== 'all' && (
                    <span className="inline-flex items-center gap-1 bg-purple-50 text-purple-800 border border-purple-200 rounded-lg px-2 py-0.5 font-bold">
                      <span>🎯 {activeInterestLabel}</span>
                      <button 
                        type="button" 
                        onClick={() => setSelectedInterestFilter('all')}
                        className="hover:text-purple-950 font-black cursor-pointer text-xs ml-0.5"
                      >
                        ✕
                      </button>
                    </span>
                  )}

                  {searchContactQuery.trim() !== '' && (
                    <span className="inline-flex items-center gap-1 bg-sky-50 text-sky-800 border border-sky-200 rounded-lg px-2 py-0.5 font-bold">
                      <span>🔍 &quot;{searchContactQuery}&quot;</span>
                      <button 
                        type="button" 
                        onClick={() => setSearchContactQuery('')}
                        className="hover:text-sky-950 font-black cursor-pointer text-xs ml-0.5"
                      >
                        ✕
                      </button>
                    </span>
                  )}

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedSkinMonthFilter('all');
                      setSelectedInterestFilter('all');
                      setSearchContactQuery('');
                      setContactsTabFilter('all');
                    }}
                    className="text-[10px] text-rose-600 hover:text-rose-800 font-extrabold hover:underline cursor-pointer ml-1"
                  >
                    Azzera tutto
                  </button>
                </div>
              )}
            </div>

            {/* FINESTRELLA FILTRI APRIBILE (Modal Popup) */}
            {isContactsFilterModalOpen && (
              <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-900/60 backdrop-blur-xs animate-fade-in">
                {/* Backdrop click to close */}
                <div 
                  className="absolute inset-0"
                  onClick={() => setIsContactsFilterModalOpen(false)}
                />
                
                {/* Finestrella Container */}
                <div className="relative bg-white rounded-2xl sm:rounded-3xl shadow-2xl border border-slate-200/90 max-w-lg w-full max-h-[90vh] flex flex-col overflow-hidden animate-scale-up z-10 text-left">
                  {/* Header */}
                  <div className="p-4 sm:p-5 border-b border-slate-100 flex items-center justify-between shrink-0 bg-slate-50/80">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-3xs">
                        <SlidersHorizontal className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="text-sm sm:text-base font-black text-slate-900">
                          Filtri e Ricerca Contatti
                        </h3>
                        <p className="text-[11px] text-slate-500 font-medium">
                          Scegli i parametri per filtrare l'archivio contatti
                        </p>
                      </div>
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => setIsContactsFilterModalOpen(false)}
                      className="w-8 h-8 rounded-xl bg-white hover:bg-slate-100 text-slate-500 hover:text-slate-800 border border-slate-200 flex items-center justify-center cursor-pointer transition-colors shadow-3xs"
                      title="Chiudi finestrella filtri"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Body: Scrollable */}
                  <div className="p-4 sm:p-5 overflow-y-auto space-y-4 sm:space-y-5 text-left">
                    {/* Sezione 1: Ricerca Testo */}
                    <div>
                      <label className="block text-xs font-black uppercase text-slate-600 tracking-wider mb-1.5">
                        🔍 Cerca per Nome, Cellulare o Note
                      </label>
                      <div className="relative">
                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs">🔍</span>
                        <input
                          type="text"
                          value={searchContactQuery}
                          onChange={(e) => setSearchContactQuery(e.target.value)}
                          placeholder="Digita per cercare un contatto..."
                          className="w-full pl-9 pr-8 py-2.5 bg-slate-50 border border-slate-250 rounded-xl text-xs font-semibold outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500 text-slate-800"
                        />
                        {searchContactQuery && (
                          <button
                            type="button"
                            onClick={() => setSearchContactQuery('')}
                            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 text-xs font-bold p-1 cursor-pointer"
                            title="Svuota campo di ricerca"
                          >
                            ✕
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Sezione 2: Categoria Promemoria */}
                    <div>
                      <label className="block text-xs font-black uppercase text-slate-600 tracking-wider mb-1.5">
                        📋 Stato Promemoria & Follow-up
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setContactsTabFilter('all')}
                          className={`p-2.5 rounded-xl text-xs font-bold text-left border transition-all cursor-pointer flex items-center justify-between ${
                            contactsTabFilter === 'all'
                              ? 'bg-slate-900 text-white border-slate-900 shadow-2xs'
                              : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          <span>Tutti i contatti</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-black ${
                            contactsTabFilter === 'all' ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-700'
                          }`}>
                            {contacts.length}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setContactsTabFilter('urgent')}
                          className={`p-2.5 rounded-xl text-xs font-bold text-left border transition-all cursor-pointer flex items-center justify-between ${
                            contactsTabFilter === 'urgent'
                              ? 'bg-rose-600 text-white border-rose-700 shadow-2xs'
                              : urgentReminders.length > 0
                              ? 'bg-rose-50 hover:bg-rose-100 text-rose-800 border-rose-200'
                              : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          <span className="truncate">⚠️ Da Gestire Oggi</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-black shrink-0 ${
                            contactsTabFilter === 'urgent' ? 'bg-white text-rose-700' : 'bg-rose-600 text-white'
                          }`}>
                            {urgentReminders.length}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setContactsTabFilter('reminders')}
                          className={`p-2.5 rounded-xl text-xs font-bold text-left border transition-all cursor-pointer flex items-center justify-between ${
                            contactsTabFilter === 'reminders'
                              ? 'bg-amber-500 text-white border-amber-600 shadow-2xs'
                              : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          <span className="truncate">🔔 Con Promemoria</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-black shrink-0 ${
                            contactsTabFilter === 'reminders' ? 'bg-white text-amber-700' : 'bg-amber-100 text-amber-800'
                          }`}>
                            {coachRemindersList.filter(r => !r.isCompleted).length}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setContactsTabFilter('completed')}
                          className={`p-2.5 rounded-xl text-xs font-bold text-left border transition-all cursor-pointer flex items-center justify-between ${
                            contactsTabFilter === 'completed'
                              ? 'bg-emerald-600 text-white border-emerald-700 shadow-2xs'
                              : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          <span className="truncate">✅ Completati</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-black shrink-0 ${
                            contactsTabFilter === 'completed' ? 'bg-white text-emerald-700' : 'bg-emerald-100 text-emerald-800'
                          }`}>
                            {completedReminders.length}
                          </span>
                        </button>
                      </div>
                    </div>

                    {/* Sezione 3: Mese Trattamento Dropdown */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-black uppercase text-slate-600 tracking-wider flex items-center gap-1.5">
                          <span>📅</span> Mese in cui hanno effettuato il trattamento
                        </label>
                        {selectedSkinMonthFilter !== 'all' && (
                          <button
                            type="button"
                            onClick={() => setSelectedSkinMonthFilter('all')}
                            className="text-[10px] text-emerald-600 font-bold hover:underline cursor-pointer"
                          >
                            Tutti i mesi
                          </button>
                        )}
                      </div>
                      <select
                        value={selectedSkinMonthFilter}
                        onChange={(e) => setSelectedSkinMonthFilter(e.target.value)}
                        className="w-full text-xs font-bold py-2.5 px-3 bg-slate-50 border border-slate-250 rounded-xl outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500 text-slate-800 cursor-pointer shadow-3xs"
                      >
                        <option value="all">📅 Tutti i mesi ({contacts.length} clienti)</option>
                        {availableSkinMonthsList.map(m => (
                          <option key={m.ymKey} value={m.ymKey}>
                            {m.label} ({m.count} {m.count === 1 ? 'cliente' : 'clienti'})
                          </option>
                        ))}
                        {withoutDateCount > 0 && (
                          <option value="none">Senza data trattamento ({withoutDateCount})</option>
                        )}
                      </select>
                    </div>

                    {/* Sezione 4: Spunta di Interesse */}
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label className="text-xs font-black uppercase text-slate-600 tracking-wider flex items-center gap-1.5">
                          <span>🎯</span> Spunta di Interesse
                        </label>
                        {selectedInterestFilter !== 'all' && (
                          <button
                            type="button"
                            onClick={() => setSelectedInterestFilter('all')}
                            className="text-[10px] text-purple-600 font-bold hover:underline cursor-pointer"
                          >
                            Tutti gli interessi
                          </button>
                        )}
                      </div>

                      {/* Dropdown Principale */}
                      <select
                        value={selectedInterestFilter}
                        onChange={(e) => setSelectedInterestFilter(e.target.value)}
                        className="w-full text-xs font-bold py-2.5 px-3 bg-slate-50 border border-slate-250 rounded-xl outline-none focus:bg-white focus:ring-2 focus:ring-emerald-500 text-slate-800 cursor-pointer shadow-3xs mb-2.5"
                      >
                        <option value="all">Tutti gli interessi ({contacts.length})</option>
                        <option value="evaluation">📊 Valutazione ({evaluationCount})</option>
                        <option value="activityInfo">ℹ️ Info Attività ({activityInfoCount})</option>
                        <option value="sport">🏃 Sport ({sportCount})</option>
                        <option value="smartboxTagliando">🎁 Tagliando Smartbox ({smartboxCount})</option>
                        <option value="has_any">⭐ Almeno un interesse spuntato ({hasAnyInterestCount})</option>
                        <option value="none">⚪ Nessun interesse specificato ({noneInterestCount})</option>
                      </select>

                      {/* Bottoni Rapidi a Griglia per Selezione Immediata */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedInterestFilter(selectedInterestFilter === 'evaluation' ? 'all' : 'evaluation')}
                          className={`p-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer flex items-center justify-between ${
                            selectedInterestFilter === 'evaluation'
                              ? 'bg-emerald-600 text-white border-emerald-700 shadow-3xs'
                              : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          <span>📊 Valutazione</span>
                          <span className="text-[10px] font-black">{evaluationCount}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedInterestFilter(selectedInterestFilter === 'activityInfo' ? 'all' : 'activityInfo')}
                          className={`p-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer flex items-center justify-between ${
                            selectedInterestFilter === 'activityInfo'
                              ? 'bg-emerald-600 text-white border-emerald-700 shadow-3xs'
                              : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          <span>ℹ️ Attività</span>
                          <span className="text-[10px] font-black">{activityInfoCount}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedInterestFilter(selectedInterestFilter === 'sport' ? 'all' : 'sport')}
                          className={`p-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer flex items-center justify-between ${
                            selectedInterestFilter === 'sport'
                              ? 'bg-emerald-600 text-white border-emerald-700 shadow-3xs'
                              : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          <span>🏃 Sport</span>
                          <span className="text-[10px] font-black">{sportCount}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setSelectedInterestFilter(selectedInterestFilter === 'smartboxTagliando' ? 'all' : 'smartboxTagliando')}
                          className={`p-2 rounded-xl text-[11px] font-bold border transition-all cursor-pointer flex items-center justify-between ${
                            selectedInterestFilter === 'smartboxTagliando'
                              ? 'bg-purple-600 text-white border-purple-700 shadow-3xs'
                              : 'bg-white hover:bg-slate-50 text-slate-700 border-slate-200'
                          }`}
                        >
                          <span>🎁 Smartbox</span>
                          <span className="text-[10px] font-black">{smartboxCount}</span>
                        </button>
                      </div>
                    </div>

                    {/* Riepilogo Risultati */}
                    <div className="bg-emerald-50/80 border border-emerald-200/90 rounded-2xl p-3 flex items-center justify-between">
                      <div className="flex items-center gap-2 text-xs font-bold text-emerald-950">
                        <span>👥 Risultati:</span>
                        <span>{filteredContacts.length} contatti trovati</span>
                        <span className="text-emerald-700/80 font-normal">su {contacts.length} totali</span>
                      </div>
                      {hasActiveFilters && (
                        <span className="text-[10px] font-black uppercase text-emerald-800 bg-white border border-emerald-300 px-2 py-0.5 rounded-full shadow-3xs">
                          {activeFiltersCount} {activeFiltersCount === 1 ? 'Filtro Attivo' : 'Filtri Attivi'}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Window Footer */}
                  <div className="p-3 sm:p-4 border-t border-slate-100 bg-slate-50/80 flex items-center justify-between gap-2 shrink-0">
                    {hasActiveFilters ? (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSkinMonthFilter('all');
                          setSelectedInterestFilter('all');
                          setSearchContactQuery('');
                          setContactsTabFilter('all');
                        }}
                        className="px-3.5 py-2.5 rounded-xl text-xs font-bold text-rose-600 hover:text-rose-700 bg-white hover:bg-rose-50 border border-rose-200 transition-all cursor-pointer flex items-center gap-1.5 shadow-3xs"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Azzera Filtri</span>
                      </button>
                    ) : (
                      <span className="text-xs text-slate-400 font-semibold px-2">
                        Tutti i contatti visualizzati
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => setIsContactsFilterModalOpen(false)}
                      className="px-5 py-2.5 rounded-xl text-xs font-black text-white bg-slate-900 hover:bg-slate-800 shadow-md transition-all cursor-pointer flex items-center gap-2"
                    >
                      <Check className="w-4 h-4" />
                      <span>Mostra {filteredContacts.length} Contatti</span>
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Table Container */}
            <div className="border border-slate-200/90 rounded-2xl overflow-hidden bg-white shadow-3xs flex-1 min-h-0 overflow-y-auto mt-2">
              {filteredContacts.length === 0 ? (
                <div className="p-12 text-center text-slate-400 space-y-3">
                  <span className="text-4xl block">📁</span>
                  <p className="text-sm font-bold text-slate-700">Nessun contatto trovato con i filtri selezionati.</p>
                  <p className="text-xs text-slate-400">
                    {hasActiveFilters ? 'Prova a modificare o azzerare i filtri per visualizzare più contatti.' : 'Inizia inserendo un contatto nel modulo a sinistra.'}
                  </p>
                  {hasActiveFilters && (
                    <div className="flex items-center justify-center gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => setIsContactsFilterModalOpen(true)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-emerald-600 text-white rounded-xl text-xs font-bold hover:bg-emerald-700 transition-all cursor-pointer shadow-3xs"
                      >
                        <SlidersHorizontal className="w-3.5 h-3.5" />
                        Modifica Filtri
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedSkinMonthFilter('all');
                          setSelectedInterestFilter('all');
                          setSearchContactQuery('');
                          setContactsTabFilter('all');
                        }}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all cursor-pointer shadow-3xs"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        Azzera Filtri
                      </button>
                    </div>
                  )}
                </div>
              ) : (
                <>
                  {/* Mobile Touch Cards View (Responsive on phones or when cards view is active) */}
                  <div className={`p-2.5 sm:p-3 space-y-2.5 overflow-y-auto overscroll-contain h-full touch-pan-y ${contactsViewMode === 'table' ? 'hidden' : 'block md:hidden'}`}>
                    {filteredContacts.map((contact) => (
                      <div 
                        key={contact.id}
                        className={`bg-white rounded-2xl border p-3.5 shadow-2xs text-left space-y-2.5 transition-all ${
                          editingContactId === contact.id ? 'border-amber-400 bg-amber-50/20 ring-2 ring-amber-300' : 'border-slate-200 hover:border-slate-300'
                        }`}
                      >
                        {/* Card Top: Initials Avatar, Name, Treatment Date */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-9 h-9 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold text-xs uppercase shrink-0 shadow-3xs">
                              {contact.contactName ? contact.contactName.trim().slice(0, 2) : '👤'}
                            </div>
                            <div className="min-w-0">
                              <button
                                type="button"
                                onClick={() => setSelectedContactForDetail(contact)}
                                className="font-black text-sm text-slate-900 hover:text-emerald-600 transition-colors cursor-pointer text-left truncate block"
                                title="Visualizza dettagli completi"
                              >
                                {contact.contactName}
                              </button>
                              {contact.phone ? (
                                <span className="text-[11px] font-semibold text-slate-500 font-mono block">
                                  {contact.phone}
                                </span>
                              ) : (
                                <span className="text-[10px] text-slate-300 italic block">Nessun cellulare</span>
                              )}
                            </div>
                          </div>

                          {/* Treatment Date & Month Pill */}
                          {contact.skinDate ? (
                            <div className="text-right shrink-0">
                              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider block">
                                Trattamento
                              </span>
                              <span className="inline-block text-[10px] font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-200/90 rounded-md px-1.5 py-0.5 capitalize">
                                📅 {formatItalianShortDate(contact.skinDate)}
                              </span>
                            </div>
                          ) : (
                            <span className="text-[10px] text-slate-400 italic shrink-0">Senza data</span>
                          )}
                        </div>

                        {/* Quick Touch Action Bar: WhatsApp, Chiama, Modifica, Elimina */}
                        <div className="flex items-center gap-1.5 pt-1 border-t border-slate-100">
                          {contact.phone ? (() => {
                            const cleaned = String(contact.phone).replace(/\D/g, '');
                            const waFormatted = (cleaned.length === 10 && cleaned.startsWith('3')) ? '39' + cleaned : cleaned;
                            return (
                              <>
                                <a
                                  href={`https://wa.me/${waFormatted}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold py-2 px-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 shadow-3xs"
                                >
                                  <svg className="w-3.5 h-3.5 fill-current" viewBox="0 0 24 24">
                                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.062 5.248 5.311 0 11.786 0c3.137.001 6.086 1.222 8.303 3.442 2.218 2.22 3.437 5.17 3.437 8.307-.005 6.486-5.253 11.732-11.73 11.732-2.008-.002-3.98-.517-5.732-1.496L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.316 0 9.64-4.32 9.643-9.637.002-2.578-1.002-5.001-2.825-6.825C16.467 2.328 14.048 1.326 11.47 1.326 6.155 1.326 1.83 5.645 1.828 10.963c0 1.701.447 3.361 1.295 4.837l-.953 3.477 3.564-.934zm11.332-6.52c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.371-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                                  </svg>
                                  <span>WhatsApp</span>
                                </a>
                                <a
                                  href={`tel:${contact.phone}`}
                                  className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl transition-colors shrink-0"
                                  title="Chiama al cellulare"
                                >
                                  <Phone className="w-3.5 h-3.5" />
                                </a>
                              </>
                            );
                          })() : null}

                          <button
                            type="button"
                            onClick={() => handleEditContactClick(contact)}
                            className="p-2 bg-amber-50 hover:bg-amber-100 text-amber-700 border border-amber-200/80 rounded-xl transition-colors font-bold text-xs shrink-0 flex items-center gap-1"
                            title="Modifica contatto"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                            <span className="text-[10px] hidden xs:inline">Modifica</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDeleteContact(contact.id)}
                            className="p-2 bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200/80 rounded-xl transition-colors shrink-0"
                            title="Elimina contatto"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {/* Reminder Bar if applicable */}
                        {contact.hasReminder && contact.reminderDate && (() => {
                          const today = new Date();
                          today.setHours(0, 0, 0, 0);
                          const target = new Date(contact.reminderDate + 'T00:00:00');
                          const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                          const isDone = !!contact.reminderCompleted;
                          const isToday = !isDone && diffDays === 0;
                          const isOverdue = !isDone && diffDays < 0;

                          return (
                            <div className={`p-2 rounded-xl border flex items-center justify-between text-xs ${
                              isDone 
                                ? 'bg-emerald-50/60 border-emerald-200 text-emerald-800'
                                : isToday
                                ? 'bg-amber-100/70 border-amber-300 text-amber-900 font-bold animate-pulse'
                                : isOverdue
                                ? 'bg-rose-50 border-rose-200 text-rose-900 font-bold'
                                : 'bg-sky-50/60 border-sky-200 text-sky-800'
                            }`}>
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span>{isDone ? '✓' : isToday ? '🔔' : isOverdue ? '⚠️' : '⏰'}</span>
                                <span className="text-[11px] truncate">
                                  {isDone ? 'Promemoria completato' : isToday ? 'OGGI: ' + (contact.reminderNote || 'Follow-up') : isOverdue ? `Scaduto da ${Math.abs(diffDays)} gg: ` + (contact.reminderNote || '') : `Tra ${diffDays} gg: ` + (contact.reminderNote || '')}
                                </span>
                              </div>
                              {!isDone && (
                                <button
                                  type="button"
                                  onClick={() => handlePatchReminder(contact.id, { completed: true })}
                                  className="text-[10px] font-black bg-emerald-600 hover:bg-emerald-700 text-white px-2 py-0.5 rounded-lg shrink-0 ml-1.5 cursor-pointer"
                                >
                                  Fatto ✓
                                </button>
                              )}
                            </div>
                          );
                        })()}

                        {/* Interests Badges */}
                        <div className="flex flex-wrap items-center gap-1 pt-0.5">
                          {contact.evaluation && (
                            <span className="text-[10px] font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-md px-1.5 py-0.5 flex items-center gap-1">
                              <span>📊</span> Valutazione
                            </span>
                          )}
                          {contact.activityInfo && (
                            <span className="text-[10px] font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-md px-1.5 py-0.5 flex items-center gap-1">
                              <span>ℹ️</span> Info Attività
                            </span>
                          )}
                          {contact.sport && (
                            <span className="text-[10px] font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-md px-1.5 py-0.5 flex items-center gap-1">
                              <span>🏃</span> Sport
                            </span>
                          )}
                          {contact.smartboxTagliando && (
                            <span className="text-[10px] font-extrabold bg-purple-50 text-purple-800 border border-purple-200 rounded-md px-1.5 py-0.5 flex items-center gap-1">
                              <span>🎁</span> Smartbox
                            </span>
                          )}
                          {!contact.evaluation && !contact.activityInfo && !contact.sport && !contact.smartboxTagliando && (
                            <span className="text-[10px] text-slate-400 italic">Nessun interesse specificato</span>
                          )}
                        </div>

                        {/* Products & Notes if any */}
                        {(contact.productsPurchased || contact.notes) && (
                          <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-150 space-y-1 text-xs">
                            {contact.productsPurchased && (
                              <div className="text-[11px] text-slate-700">
                                <strong className="text-slate-900 font-bold">🛍️ Prodotti:</strong> {contact.productsPurchased}
                              </div>
                            )}
                            {contact.notes && (
                              <div className="text-[11px] text-slate-600 italic">
                                <strong className="text-slate-700 font-bold not-italic">📝 Note:</strong> {contact.notes}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Desktop Wide Table View */}
                  <div className={`overflow-x-auto h-full ${contactsViewMode === 'cards' ? 'hidden md:block' : 'block'}`}>
                    <table className="w-full text-left border-collapse text-slate-800 min-w-[850px]">
                    <thead className="sticky top-0 z-10">
                      <tr className="bg-slate-100 border-b border-slate-200 text-[10px] font-black uppercase text-slate-500 tracking-wider">
                        <th className="p-3.5 pl-4">Nome Contatto</th>
                        <th className="p-3.5">Cellulare</th>
                        <th className="p-3.5">Mese & Data Trattamento</th>
                        <th className="p-3.5 text-center">🔔 Promemoria</th>
                        <th className="p-3.5 text-center w-20">Valutazione</th>
                        <th className="p-3.5 text-center w-20">Info Attività</th>
                        <th className="p-3.5 text-center w-16">Sport</th>
                        <th className="p-3.5 text-center w-28">Smartbox</th>
                        <th className="p-3.5">Prodotti Acquistati</th>
                        <th className="p-3.5">Note</th>
                        <th className="p-3.5 text-right pr-4 w-24">Azioni</th>
                        <th className="p-3.5 text-center w-14 pr-4">WhatsApp</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {filteredContacts.map((contact) => (
                        <tr 
                          key={contact.id} 
                          className={`hover:bg-slate-50/70 transition-colors ${editingContactId === contact.id ? 'bg-amber-50/50' : ''}`}
                        >
                          <td className="p-3.5 pl-4 font-black text-slate-900">
                            <button
                              type="button"
                              onClick={() => setSelectedContactForDetail(contact)}
                              className="hover:text-emerald-600 text-left transition-colors cursor-pointer outline-none focus:underline"
                              title="Visualizza dettagli completi"
                            >
                              {contact.contactName}
                            </button>
                          </td>
                          <td className="p-3.5 font-semibold text-slate-700 font-mono">
                            {contact.phone || <span className="text-slate-300 italic">—</span>}
                          </td>

                          {/* Data Trattamento with Month Badge */}
                          <td className="p-3.5 text-slate-700 font-medium">
                            {contact.skinDate ? (
                              <div className="space-y-0.5">
                                <div className="font-mono font-bold text-xs text-slate-800">
                                  {formatItalianDate(contact.skinDate)}
                                </div>
                                {(() => {
                                  const match = contact.skinDate.trim().match(/^(\d{4})-(\d{2})/);
                                  if (match) {
                                    const d = new Date(parseInt(match[1], 10), parseInt(match[2], 10) - 1, 1);
                                    const monthLabel = d.toLocaleDateString('it-IT', { month: 'short', year: 'numeric' });
                                    return (
                                      <span className="inline-block text-[9px] font-extrabold text-emerald-800 bg-emerald-50 border border-emerald-200/80 rounded px-1.5 py-0.2 capitalize">
                                        📅 {monthLabel}
                                      </span>
                                    );
                                  }
                                  return null;
                                })()}
                              </div>
                            ) : (
                              <span className="text-slate-300 italic text-[11px]">—</span>
                            )}
                          </td>

                          {/* Reminder status cell */}
                          <td className="p-3.5 text-center whitespace-nowrap">
                            {contact.hasReminder && contact.reminderDate ? (() => {
                              const today = new Date();
                              today.setHours(0, 0, 0, 0);
                              const target = new Date(contact.reminderDate + 'T00:00:00');
                              const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                              const isDone = !!contact.reminderCompleted;
                              const isToday = !isDone && diffDays === 0;
                              const isOverdue = !isDone && diffDays < 0;

                              if (isDone) {
                                return (
                                  <span 
                                    className="inline-flex items-center gap-1 bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-2 py-0.5 rounded-full"
                                    title={contact.reminderNote || 'Promemoria completato'}
                                  >
                                    ✓ Fatto
                                  </span>
                                );
                              }

                              if (isToday) {
                                return (
                                  <div className="inline-flex items-center gap-1">
                                    <span 
                                      className="inline-flex items-center gap-1 bg-amber-100 text-amber-900 border border-amber-300 text-[10px] font-black px-2 py-0.5 rounded-full animate-pulse shadow-3xs"
                                      title={`OGGI: ${contact.reminderNote || 'Follow-up'}`}
                                    >
                                      🔔 Oggi!
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handlePatchReminder(contact.id, { completed: true })}
                                      className="text-emerald-600 hover:text-emerald-700 p-0.5 rounded transition-colors text-xs font-black cursor-pointer"
                                      title="Segna come completato"
                                    >
                                      ✓
                                    </button>
                                  </div>
                                );
                              }

                              if (isOverdue) {
                                return (
                                  <div className="inline-flex items-center gap-1">
                                    <span 
                                      className="inline-flex items-center gap-1 bg-rose-100 text-rose-900 border border-rose-300 text-[10px] font-black px-2 py-0.5 rounded-full shadow-3xs"
                                      title={`Scaduto da ${Math.abs(diffDays)} giorni: ${contact.reminderNote || ''}`}
                                    >
                                      ⚠️ {Math.abs(diffDays)} gg fa
                                    </span>
                                    <button
                                      type="button"
                                      onClick={() => handlePatchReminder(contact.id, { completed: true })}
                                      className="text-emerald-600 hover:text-emerald-700 p-0.5 rounded transition-colors text-xs font-black cursor-pointer"
                                      title="Segna come completato"
                                    >
                                      ✓
                                    </button>
                                  </div>
                                );
                              }

                              return (
                                <span 
                                  className="inline-flex items-center gap-1 bg-sky-50 text-sky-800 border border-sky-200 text-[10px] font-bold px-2 py-0.5 rounded-full"
                                  title={`Previsto per il ${new Date(contact.reminderDate).toLocaleDateString('it-IT')}: ${contact.reminderNote || ''}`}
                                >
                                  ⏰ Tra {diffDays} gg
                                </span>
                              );
                            })() : (
                              <button
                                type="button"
                                onClick={() => {
                                  setQuickReminderContact(contact);
                                  setQuickReminderDays(7);
                                  const d = new Date();
                                  d.setDate(d.getDate() + 7);
                                  setQuickReminderDate(d.toISOString().split('T')[0]);
                                  setQuickReminderNote('Follow-up contatto');
                                }}
                                className="text-[10px] font-bold text-slate-400 hover:text-amber-700 hover:bg-amber-50 px-2 py-0.5 rounded-lg border border-dashed border-slate-300 hover:border-amber-300 transition-all cursor-pointer"
                                title="Imposta promemoria dopo determinati giorni"
                              >
                                + Promemoria
                              </button>
                            )}
                          </td>
                          
                          {/* Checkboxes Displays: only show checkmarks */}
                          <td className="p-3.5 text-center">
                            {contact.evaluation ? (
                              <span className="inline-flex items-center justify-center bg-emerald-100 text-emerald-800 font-black text-xs px-2 py-0.5 rounded-full border border-emerald-200" title="Valutazione: Sì">
                                ✓
                              </span>
                            ) : (
                              <span className="text-slate-200">—</span>
                            )}
                          </td>
                          <td className="p-3.5 text-center">
                            {contact.activityInfo ? (
                              <span className="inline-flex items-center justify-center bg-emerald-100 text-emerald-800 font-black text-xs px-2 py-0.5 rounded-full border border-emerald-200" title="Info Attività: Sì">
                                ✓
                              </span>
                            ) : (
                              <span className="text-slate-200">—</span>
                            )}
                          </td>
                          <td className="p-3.5 text-center">
                            {contact.sport ? (
                              <span className="inline-flex items-center justify-center bg-emerald-100 text-emerald-800 font-black text-xs px-2 py-0.5 rounded-full border border-emerald-200" title="Sport: Sì">
                                ✓
                              </span>
                            ) : (
                              <span className="text-slate-200">—</span>
                            )}
                          </td>
                          <td className="p-3.5 text-center">
                            {contact.smartboxTagliando ? (
                              <span className="inline-flex items-center justify-center bg-purple-100 text-purple-800 font-black text-xs px-2 py-0.5 rounded-full border border-purple-200" title="Tagliando Smartbox: Sì">
                                ✓
                              </span>
                            ) : (
                              <span className="text-slate-200">—</span>
                            )}
                          </td>

                          <td className="p-3.5 text-slate-600 max-w-[150px] truncate font-medium" title={contact.productsPurchased}>
                            {contact.productsPurchased || <span className="text-slate-300 italic">nessuno</span>}
                          </td>
                          <td className="p-3.5 text-slate-600 max-w-[180px] truncate font-medium" title={contact.notes}>
                            {contact.notes || <span className="text-slate-300">—</span>}
                          </td>
                          <td className="p-3.5 text-right pr-4 space-x-2">
                            <button
                              onClick={() => handleEditContactClick(contact)}
                              className="text-slate-400 hover:text-amber-600 font-bold transition-colors cursor-pointer text-[11px]"
                              title="Modifica contatto"
                            >
                              ✏️
                            </button>
                            <button
                              onClick={() => handleDeleteContact(contact.id)}
                              className="text-slate-400 hover:text-red-600 font-bold transition-colors cursor-pointer text-[11px]"
                              title="Elimina contatto"
                            >
                              🗑️
                            </button>
                          </td>
                          <td className="p-3.5 text-center pr-4">
                            {contact.phone ? (() => {
                              const cleaned = String(contact.phone).replace(/\D/g, '');
                              const formatted = (cleaned.length === 10 && cleaned.startsWith('3')) ? '39' + cleaned : cleaned;
                              return (
                                <a
                                  href={`https://wa.me/${formatted}`}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center justify-center w-8 h-8 rounded-full bg-emerald-50 hover:bg-emerald-100 transition-colors"
                                  title="Apri chat WhatsApp"
                                >
                                  <svg className="w-4.5 h-4.5 fill-emerald-600" viewBox="0 0 24 24">
                                    <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.062 5.248 5.311 0 11.786 0c3.137.001 6.086 1.222 8.303 3.442 2.218 2.22 3.437 5.17 3.437 8.307-.005 6.486-5.253 11.732-11.73 11.732-2.008-.002-3.98-.517-5.732-1.496L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.316 0 9.64-4.32 9.643-9.637.002-2.578-1.002-5.001-2.825-6.825C16.467 2.328 14.048 1.326 11.47 1.326 6.155 1.326 1.83 5.645 1.828 10.963c0 1.701.447 3.361 1.295 4.837l-.953 3.477 3.564-.934zm11.332-6.52c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.371-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                                  </svg>
                                </a>
                              );
                            })() : (
                              <span className="text-slate-200">—</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
            </div>
          </div>
        );

        return isContactsDbFullscreen ? (
          /* FULLSCREEN VIEW */
          <div className="fixed inset-0 z-50 bg-slate-100 flex flex-col w-full h-screen overflow-hidden text-slate-800 animate-fade-in">
            {/* Fullscreen Header */}
            <div className="bg-slate-900 text-white px-4 sm:px-6 py-3 sm:py-3.5 flex items-center justify-between shadow-md shrink-0">
              <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                <span className="text-xl sm:text-2xl shrink-0">🗂️</span>
                <div className="text-left min-w-0">
                  <div className="flex items-center gap-1.5 sm:gap-2">
                    <h3 className="font-display font-extrabold text-xs sm:text-base tracking-wide uppercase text-white truncate">
                      Database Contatti Privato
                    </h3>
                    <span className="hidden sm:inline text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full shrink-0">
                      Schermo Intero
                    </span>
                  </div>
                  <p className="text-[10px] sm:text-[11px] text-slate-400 font-medium truncate">
                    Operatore: <strong className="text-white">{activeCoach.name}</strong> • 🔒 Archivio privato
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                {/* Mobile Tab Switcher in Header */}
                <button
                  type="button"
                  onClick={() => {
                    if (mobileContactsTab === 'form') {
                      handleCancelContactEdit();
                      setMobileContactsTab('list');
                    } else {
                      handleCancelContactEdit();
                      setMobileContactsTab('form');
                    }
                  }}
                  className="md:hidden bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 rounded-xl transition-all cursor-pointer text-xs font-black flex items-center gap-1 shadow-3xs"
                >
                  {mobileContactsTab === 'form' ? (
                    <>
                      <span>📋</span>
                      <span>Vedi Elenco</span>
                    </>
                  ) : (
                    <>
                      <span>➕</span>
                      <span>Nuovo Contatto</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setIsContactsDbFullscreen(false)}
                  className="hidden md:flex text-slate-300 hover:text-white px-2.5 py-1.5 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer text-xs font-bold items-center gap-1.5 border border-slate-700"
                  title="Riduci a visualizzazione finestra"
                >
                  <Minimize2 className="w-3.5 h-3.5" />
                  <span className="hidden lg:inline">Riduci Finestra</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setIsContactsDbOpen(false);
                    handleCancelContactEdit();
                  }}
                  className="bg-slate-800 hover:bg-rose-600 text-slate-300 hover:text-white px-3 py-1.5 rounded-xl transition-all cursor-pointer text-xs font-bold flex items-center gap-1.5"
                  title="Chiudi archivio database"
                >
                  <X className="w-4 h-4" />
                  <span className="hidden sm:inline">Chiudi</span>
                </button>
              </div>
            </div>

            {/* Fullscreen Main Workspace (Split-View on iPad & Desktop) */}
            <div className="flex-1 min-h-0 p-2 sm:p-4 lg:p-5 flex flex-col md:flex-row gap-3 lg:gap-5 overflow-hidden">
              {/* Form Column: On mobile, only shown if mobileContactsTab === 'form'; on iPad/desktop (md+), always visible */}
              <div className={`w-full md:w-[320px] lg:w-[380px] xl:w-[410px] shrink-0 h-full flex flex-col overflow-hidden ${
                mobileContactsTab === 'form' ? 'flex flex-1 md:flex-none' : 'hidden md:flex'
              }`}>
                {renderContactForm()}
              </div>

              {/* Table / List Column: On mobile, only shown if mobileContactsTab === 'list'; on iPad/desktop (md+), always visible */}
              <div className={`flex-1 min-w-0 h-full flex flex-col overflow-hidden ${
                mobileContactsTab === 'list' ? 'flex' : 'hidden md:flex'
              }`}>
                {renderContactsTableAndFilters()}
              </div>
            </div>
          </div>
        ) : (
          /* WINDOWED VIEW (if user clicks Riduci Finestra) */
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-2 sm:p-4">
            <div className="bg-white rounded-3xl max-w-7xl w-full shadow-2xl border border-slate-150 overflow-hidden text-slate-800 flex flex-col max-h-[95vh] h-full animate-scale-up">
              
              {/* Windowed Header */}
              <div className="bg-slate-900 text-white p-3.5 sm:p-5 flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
                  <span className="text-xl sm:text-2xl shrink-0">🗂️</span>
                  <div className="text-left min-w-0">
                    <h3 className="font-display font-extrabold text-xs sm:text-sm tracking-wide uppercase truncate">
                      Database Contatti Privato
                    </h3>
                    <p className="text-[10px] text-slate-400 font-medium truncate">
                      Operatore: <strong className="text-white">{activeCoach.name}</strong> • 🔒 Archivio privato
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
                  {/* Mobile Tab Switcher */}
                  <button
                    type="button"
                    onClick={() => {
                      if (mobileContactsTab === 'form') {
                        handleCancelContactEdit();
                        setMobileContactsTab('list');
                      } else {
                        handleCancelContactEdit();
                        setMobileContactsTab('form');
                      }
                    }}
                    className="md:hidden bg-emerald-600 hover:bg-emerald-700 text-white px-2.5 py-1.5 rounded-xl transition-all cursor-pointer text-xs font-black flex items-center gap-1 shadow-3xs"
                  >
                    {mobileContactsTab === 'form' ? '📋 Elenco' : '➕ Nuovo'}
                  </button>

                  <button
                    type="button"
                    onClick={() => setIsContactsDbFullscreen(true)}
                    className="hidden sm:flex text-slate-300 hover:text-white px-2.5 py-1.5 rounded-xl hover:bg-slate-800 transition-colors cursor-pointer text-xs font-bold items-center gap-1.5 border border-slate-700"
                    title="Espandi a schermo intero"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span className="hidden lg:inline">Schermo Intero</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsContactsDbOpen(false);
                      handleCancelContactEdit();
                    }}
                    className="text-slate-400 hover:text-white transition-colors cursor-pointer text-sm font-bold p-1"
                  >
                    ✕
                  </button>
                </div>
              </div>

              {/* Windowed Body (Split-View on iPad & Desktop) */}
              <div className="p-2.5 sm:p-4 lg:p-5 overflow-hidden flex-1 flex flex-col md:flex-row gap-3 lg:gap-5 min-h-0 bg-slate-100/50">
                <div className={`w-full md:w-[310px] lg:w-[360px] shrink-0 h-full flex flex-col overflow-hidden ${
                  mobileContactsTab === 'form' ? 'flex flex-1 md:flex-none' : 'hidden md:flex'
                }`}>
                  {renderContactForm()}
                </div>
                <div className={`flex-1 min-w-0 h-full flex flex-col overflow-hidden ${
                  mobileContactsTab === 'list' ? 'flex' : 'hidden md:flex'
                }`}>
                  {renderContactsTableAndFilters()}
                </div>
              </div>

              {/* Windowed Footer */}
              <div className="bg-slate-50 p-3 sm:p-4 border-t border-slate-100 flex justify-between items-center shrink-0">
                <span className="text-xs text-slate-500 font-medium">
                  Contatti visualizzati: <strong className="text-slate-800">{filteredContacts.length}</strong> su <strong>{contacts.length}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setIsContactsDbOpen(false);
                    handleCancelContactEdit();
                  }}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-5 py-2 rounded-xl transition-all cursor-pointer"
                >
                  Chiudi Archivio
                </button>
              </div>

            </div>
          </div>
        );
      })()}

      {/* Modal: CONTACT DETAILS */}
      {selectedContactForDetail && (() => {
        const contact = selectedContactForDetail;
        const cleanedPhone = contact.phone ? String(contact.phone).replace(/\D/g, '') : '';
        const waPhone = (cleanedPhone.length === 10 && cleanedPhone.startsWith('3')) ? '39' + cleanedPhone : cleanedPhone;

        return (
          <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center z-[60] p-4">
            <div className="bg-white rounded-3xl max-w-xl w-full shadow-2xl border border-slate-150 overflow-hidden animate-scale-up text-slate-800">
              
              {/* Header */}
              <div className="bg-emerald-700 text-white p-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <span className="text-xl">👤</span>
                  <h3 className="font-display font-extrabold text-sm tracking-wide uppercase">Scheda Dettagliata Contatto</h3>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedContactForDetail(null)}
                  className="text-emerald-100 hover:text-white transition-colors cursor-pointer text-sm font-bold"
                >
                  ✕
                </button>
              </div>

              {/* Content */}
              <div className="p-6 space-y-5 text-left">
                {/* Contact Name Header */}
                <div className="border-b border-slate-100 pb-3">
                  <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider">Nome Contatto</span>
                  <h4 className="text-xl font-extrabold text-slate-900">{contact.contactName}</h4>
                </div>

                {/* Grid for Cellulare & Data Skin */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-150">
                    <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-1">Cellulare</span>
                    {contact.phone ? (
                      <div className="flex flex-col gap-1.5">
                        <span className="text-xs font-bold text-slate-800 font-mono">{contact.phone}</span>
                        <a
                          href={`https://wa.me/${waPhone}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center justify-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black px-3 py-1.5 rounded-lg transition-all w-fit shadow-3xs"
                        >
                          <span>💬</span> Chat WhatsApp
                        </a>
                      </div>
                    ) : (
                      <span className="text-xs italic text-slate-400 font-semibold">Non inserito</span>
                    )}
                  </div>

                  <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-150">
                    <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-1">Data Skin</span>
                    <span className="text-xs font-bold text-slate-800 font-mono">
                      {contact.skinDate ? formatItalianDateWithYear(contact.skinDate) : '—'}
                    </span>
                  </div>
                </div>

                {/* Interesse Section */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150">
                  <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-2.5">Interesse</span>
                  <div className="flex flex-wrap gap-2">
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold ${contact.evaluation ? 'bg-emerald-100/70 border-emerald-250 text-emerald-800' : 'bg-slate-100 border-slate-200 text-slate-400 line-through'}`}>
                      <span>📊</span> Valutazione {contact.evaluation ? '✓' : ''}
                    </div>
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold ${contact.activityInfo ? 'bg-emerald-100/70 border-emerald-250 text-emerald-800' : 'bg-slate-100 border-slate-200 text-slate-400 line-through'}`}>
                      <span>ℹ️</span> Info Attività {contact.activityInfo ? '✓' : ''}
                    </div>
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold ${contact.sport ? 'bg-emerald-100/70 border-emerald-250 text-emerald-800' : 'bg-slate-100 border-slate-200 text-slate-400 line-through'}`}>
                      <span>🏃</span> Sport {contact.sport ? '✓' : ''}
                    </div>
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full border text-xs font-bold ${contact.smartboxTagliando ? 'bg-emerald-100/70 border-emerald-250 text-emerald-800' : 'bg-slate-100 border-slate-200 text-slate-400 line-through'}`}>
                      <span>🎁</span> Tagliando Smartbox {contact.smartboxTagliando ? '✓' : ''}
                    </div>
                  </div>
                </div>

                {/* Prodotti Acquistati */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150">
                  <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-1">Prodotti Acquistati</span>
                  <p className="text-xs text-slate-700 font-medium whitespace-pre-wrap leading-relaxed">
                    {contact.productsPurchased || <span className="italic text-slate-400 font-semibold">Nessun prodotto acquistato registrato.</span>}
                  </p>
                </div>

                {/* Note */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-150">
                  <span className="text-[10px] font-bold uppercase text-slate-400 tracking-wider block mb-1">Note / Dettagli</span>
                  <p className="text-xs text-slate-700 font-medium whitespace-pre-wrap leading-relaxed">
                    {contact.notes || <span className="italic text-slate-400 font-semibold">Nessuna nota aggiuntiva.</span>}
                  </p>
                </div>

                {/* Personal Reminder / Follow-Up Detail Section */}
                <div className="bg-gradient-to-br from-amber-50/70 via-orange-50/30 to-amber-50/20 p-4 rounded-2xl border border-amber-200 text-left space-y-3 shadow-3xs">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase text-amber-800 tracking-wider flex items-center gap-1.5">
                      <span>🔔</span> Promemoria Personale & Follow-Up
                    </span>
                    {contact.hasReminder && contact.reminderDate && (() => {
                      const today = new Date();
                      today.setHours(0, 0, 0, 0);
                      const target = new Date(contact.reminderDate + 'T00:00:00');
                      const diffDays = Math.round((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                      const isDone = !!contact.reminderCompleted;
                      const isToday = !isDone && diffDays === 0;
                      const isOverdue = !isDone && diffDays < 0;

                      if (isDone) {
                        return <span className="text-[10px] font-bold bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full border border-emerald-200">✓ Completato</span>;
                      }
                      if (isToday) {
                        return <span className="text-[10px] font-black bg-amber-400 text-amber-950 px-2.5 py-0.5 rounded-full animate-pulse shadow-3xs">🚨 Da gestire OGGI!</span>;
                      }
                      if (isOverdue) {
                        return <span className="text-[10px] font-black bg-rose-100 text-rose-800 px-2 py-0.5 rounded-full border border-rose-200">⚠️ Scaduto da {Math.abs(diffDays)} gg</span>;
                      }
                      return <span className="text-[10px] font-bold bg-sky-100 text-sky-800 px-2 py-0.5 rounded-full border border-sky-200">⏰ Tra {diffDays} gg</span>;
                    })()}
                  </div>

                  {contact.hasReminder && contact.reminderDate ? (
                    <div className="space-y-3">
                      <div className="bg-white p-3 rounded-xl border border-amber-200/80 space-y-1.5">
                        <div className="flex justify-between items-center text-xs">
                          <span className="text-slate-500 font-semibold">Data programmata:</span>
                          <strong className="text-slate-800 font-mono">
                            {new Date(contact.reminderDate + 'T00:00:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
                          </strong>
                        </div>
                        {contact.reminderDays && (
                          <div className="flex justify-between items-center text-xs">
                            <span className="text-slate-500 font-semibold">Intervallo impostato:</span>
                            <span className="text-slate-700 font-bold">{contact.reminderDays} giorni</span>
                          </div>
                        )}
                        <div className="text-xs pt-1 border-t border-slate-100">
                          <span className="text-slate-500 font-semibold block text-[10px] uppercase">Motivo / Note:</span>
                          <p className="text-slate-800 font-medium italic mt-0.5">
                            &quot;{contact.reminderNote || 'Follow-up contatto'}&quot;
                          </p>
                        </div>
                      </div>

                      {/* Reminder Action Buttons */}
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => handlePatchReminder(contact.id, { completed: !contact.reminderCompleted })}
                          className={`text-xs font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer shadow-3xs flex items-center gap-1.5 ${
                            contact.reminderCompleted
                              ? 'bg-slate-200 hover:bg-slate-300 text-slate-700'
                              : 'bg-emerald-600 hover:bg-emerald-700 text-white'
                          }`}
                        >
                          {contact.reminderCompleted ? '↺ Riapri Promemoria' : '✓ Segna come Completato'}
                        </button>

                        <button
                          type="button"
                          onClick={() => handlePatchReminder(contact.id, { snoozeDays: 3 })}
                          className="bg-white hover:bg-amber-100/60 text-slate-700 border border-amber-300 text-xs font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer"
                          title="Posticipa la data del promemoria di 3 giorni"
                        >
                          ⏰ +3 giorni
                        </button>

                        <button
                          type="button"
                          onClick={() => handlePatchReminder(contact.id, { snoozeDays: 7 })}
                          className="bg-white hover:bg-amber-100/60 text-slate-700 border border-amber-300 text-xs font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer"
                          title="Posticipa la data del promemoria di 7 giorni"
                        >
                          ⏰ +7 giorni
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setQuickReminderContact(contact);
                            setQuickReminderDays(contact.reminderDays || 7);
                            setQuickReminderDate(contact.reminderDate || '');
                            setQuickReminderNote(contact.reminderNote || '');
                          }}
                          className="bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer"
                        >
                          ✏️ Modifica
                        </button>

                        <button
                          type="button"
                          onClick={() => handlePatchReminder(contact.id, { removeReminder: true })}
                          className="text-slate-400 hover:text-red-600 text-xs font-bold px-2 py-1.5 transition-colors cursor-pointer"
                        >
                          Rimuovi
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-center justify-between bg-white p-3 rounded-xl border border-amber-250">
                      <div>
                        <p className="text-xs font-bold text-slate-700">Nessun promemoria attivo per questo contatto</p>
                        <p className="text-[10px] text-slate-500">Imposta un promemoria per ricevere un avviso dopo i giorni che preferisci.</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setQuickReminderContact(contact);
                          setQuickReminderDays(7);
                          const d = new Date();
                          d.setDate(d.getDate() + 7);
                          setQuickReminderDate(d.toISOString().split('T')[0]);
                          setQuickReminderNote('Follow-up contatto');
                        }}
                        className="bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer shadow-3xs"
                      >
                        + Imposta Promemoria
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer */}
              <div className="bg-slate-50 p-5 border-t border-slate-100 flex justify-between items-center">
                <button
                  type="button"
                  onClick={() => {
                    handleEditContactClick(contact);
                    setSelectedContactForDetail(null);
                  }}
                  className="bg-amber-500 hover:bg-amber-600 text-white text-xs font-black px-4 py-2 rounded-xl transition-all shadow-3xs cursor-pointer flex items-center gap-1.5"
                >
                  <span>✏️</span> Modifica Contatto
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedContactForDetail(null)}
                  className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-5 py-2.5 rounded-xl transition-all cursor-pointer"
                >
                  Chiudi Dettagli
                </button>
              </div>

            </div>
          </div>
        );
      })()}

      {/* Modal: QUICK REMINDER SETTER / EDITOR */}
      {quickReminderContact && (
        <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center z-[70] p-4">
          <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden animate-scale-up text-left text-slate-800">
            <div className="bg-amber-500 text-white p-5 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="text-xl">🔔</span>
                <div>
                  <h3 className="font-display font-extrabold text-sm tracking-wide uppercase">
                    {quickReminderContact.hasReminder ? 'Modifica Promemoria' : 'Imposta Promemoria'}
                  </h3>
                  <p className="text-[10px] text-amber-100 font-semibold">
                    Contatto: {quickReminderContact.contactName}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setQuickReminderContact(null)}
                className="text-amber-100 hover:text-white transition-colors cursor-pointer text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-5 space-y-4">
              {/* Preset Days */}
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 tracking-wider mb-1.5">
                  Dopo quanti giorni vuoi ricevere il promemoria?
                </label>
                <div className="grid grid-cols-5 gap-1.5">
                  {[3, 7, 14, 21, 30].map(days => (
                    <button
                      key={days}
                      type="button"
                      onClick={() => {
                        setQuickReminderDays(days);
                        const d = new Date();
                        d.setDate(d.getDate() + days);
                        setQuickReminderDate(d.toISOString().split('T')[0]);
                      }}
                      className={`py-2 px-1 rounded-xl text-[10px] font-black border text-center transition-all cursor-pointer ${
                        quickReminderDays === days
                          ? 'bg-amber-500 text-white border-amber-600 shadow-2xs scale-102'
                          : 'bg-white text-slate-700 hover:bg-amber-50 border-amber-200'
                      }`}
                    >
                      {days} gg
                    </button>
                  ))}
                </div>
              </div>

              {/* Custom Days & Target Date */}
              <div className="grid grid-cols-2 gap-2 bg-slate-50 p-3 rounded-xl border border-slate-200">
                <div>
                  <span className="block text-[9px] font-bold uppercase text-slate-400">Giorni personalizzati</span>
                  <div className="flex items-center gap-1 mt-0.5">
                    <input
                      type="number"
                      min="1"
                      max="365"
                      value={quickReminderDays || ''}
                      onChange={(e) => {
                        const val = parseInt(e.target.value, 10);
                        const days = isNaN(val) ? 0 : val;
                        setQuickReminderDays(days);
                        if (days > 0) {
                          const d = new Date();
                          d.setDate(d.getDate() + days);
                          setQuickReminderDate(d.toISOString().split('T')[0]);
                        }
                      }}
                      className="w-full text-xs font-bold p-1 bg-white border border-slate-200 rounded-lg outline-none text-slate-800 font-mono"
                    />
                    <span className="text-[10px] font-bold text-slate-500">gg</span>
                  </div>
                </div>
                <div>
                  <span className="block text-[9px] font-bold uppercase text-slate-400">Data promemoria</span>
                  <input
                    type="date"
                    value={quickReminderDate}
                    onChange={(e) => {
                      const dateStr = e.target.value;
                      setQuickReminderDate(dateStr);
                      if (dateStr) {
                        const today = new Date();
                        today.setHours(0, 0, 0, 0);
                        const chosen = new Date(dateStr + 'T00:00:00');
                        const diff = Math.round((chosen.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
                        if (diff >= 0) setQuickReminderDays(diff);
                      }
                    }}
                    className="w-full text-[11px] font-bold p-1 bg-white border border-slate-200 rounded-lg outline-none text-slate-800 font-mono"
                  />
                </div>
              </div>

              {quickReminderDate && (
                <div className="text-[10px] font-semibold text-amber-900 bg-amber-50 p-2.5 rounded-xl border border-amber-200 flex items-center gap-1.5">
                  <span>📅</span>
                  <span>
                    Data prevista: <strong>{new Date(quickReminderDate + 'T00:00:00').toLocaleDateString('it-IT', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</strong>
                  </span>
                </div>
              )}

              {/* Reason / Note */}
              <div>
                <label className="block text-[10px] font-bold uppercase text-slate-500 tracking-wider mb-1">
                  Motivo / Note del promemoria
                </label>
                <input
                  type="text"
                  value={quickReminderNote}
                  onChange={(e) => setQuickReminderNote(e.target.value)}
                  placeholder="es. Verifica benessere, risultati e follow-up"
                  className="w-full text-xs font-semibold p-2.5 bg-white border border-slate-250 rounded-xl outline-none focus:ring-2 focus:ring-amber-500 text-slate-800"
                />
                <div className="flex flex-wrap gap-1 mt-1.5">
                  {['Feedback Prodotti', 'Check Risultati', 'Invito Valutazione', 'Invito Skin', 'Chiamata Follow-up'].map(s => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => setQuickReminderNote(s)}
                      className="text-[9px] font-semibold bg-slate-100 hover:bg-amber-100 text-slate-600 px-2 py-0.5 rounded-lg border border-slate-200 transition-colors cursor-pointer"
                    >
                      + {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-slate-50 p-4 border-t border-slate-150 flex items-center justify-between">
              {quickReminderContact.hasReminder ? (
                <button
                  type="button"
                  onClick={async () => {
                    await handlePatchReminder(quickReminderContact.id, { removeReminder: true });
                    setQuickReminderContact(null);
                  }}
                  className="text-xs font-bold text-red-600 hover:text-red-700 cursor-pointer"
                >
                  Rimuovi Promemoria
                </button>
              ) : <div />}

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setQuickReminderContact(null)}
                  className="px-3 py-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  Annulla
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await handlePatchReminder(quickReminderContact.id, {
                      hasReminder: true,
                      reminderDays: quickReminderDays,
                      reminderDate: quickReminderDate,
                      reminderNote: quickReminderNote,
                      completed: false
                    });
                    setQuickReminderContact(null);
                  }}
                  className="px-4 py-2 bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold rounded-xl transition-all cursor-pointer shadow-3xs"
                >
                  Salva Promemoria
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Drawer / Modal: PERSONAL REMINDERS CENTER */}
      {isRemindersDrawerOpen && (() => {
        const activeCoach = coaches.find(c => c.id === currentCoachId);
        return (
          <div className="fixed inset-0 z-[100] overflow-hidden">
            {/* Overlay backdrop */}
            <div 
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity animate-fade-in"
              onClick={() => setIsRemindersDrawerOpen(false)}
            />

            <div className="absolute inset-y-0 right-0 max-w-full flex">
              <div className="w-screen max-w-md bg-white shadow-2xl border-l border-slate-200 flex flex-col h-full animate-slide-in text-left text-slate-800">
                {/* Header */}
                <div className="px-6 py-5 bg-gradient-to-r from-amber-500 to-amber-600 text-white flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-white/20 backdrop-blur-xs flex items-center justify-center text-lg">
                      🔔
                    </div>
                    <div>
                      <h3 className="font-display font-extrabold text-sm tracking-tight uppercase">
                        I Tuoi Promemoria Personali
                      </h3>
                      <p className="text-[10px] text-amber-100 font-medium">
                        Operatore: <strong>{activeCoach?.name || 'Coach'}</strong> • Privato (visibile solo a te)
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setIsRemindersDrawerOpen(false)}
                    className="rounded-lg p-1 text-white/80 hover:text-white hover:bg-white/10 transition-all cursor-pointer"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Stat Counters & Info Bar */}
                <div className="grid grid-cols-3 divide-x divide-slate-150 bg-slate-50 border-b border-slate-200 p-3 text-center">
                  <div className="px-2">
                    <span className="block text-base font-black text-rose-600 font-mono">{urgentReminders.length}</span>
                    <span className="text-[9px] font-bold uppercase text-slate-500">Oggi / Scaduti</span>
                  </div>
                  <div className="px-2">
                    <span className="block text-base font-black text-amber-600 font-mono">{upcomingReminders.length}</span>
                    <span className="text-[9px] font-bold uppercase text-slate-500">In Arrivo</span>
                  </div>
                  <div className="px-2">
                    <span className="block text-base font-black text-emerald-600 font-mono">{completedReminders.length}</span>
                    <span className="text-[9px] font-bold uppercase text-slate-500">Completati</span>
                  </div>
                </div>

                {/* Reminders List */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {coachRemindersList.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3 text-slate-400">
                      <div className="w-14 h-14 rounded-2xl bg-amber-50 border border-amber-200 flex items-center justify-center text-2xl text-amber-500">
                        🔔
                      </div>
                      <div>
                        <p className="font-extrabold text-slate-800 text-xs">Nessun promemoria attivo</p>
                        <p className="text-[11px] text-slate-400 max-w-[240px] mt-1 leading-normal">
                          Quando aggiungi contatti nel tuo Database Personale, puoi impostare un promemoria per ricevere notifiche direttamente sul sito!
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setIsRemindersDrawerOpen(false);
                          setIsContactsDbOpen(true);
                        }}
                        className="bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold px-4 py-2 rounded-xl transition-all cursor-pointer shadow-3xs"
                      >
                        Apri Database Personale
                      </button>
                    </div>
                  ) : (
                    coachRemindersList.map((item) => {
                      const c = item.contact;
                      const cleanedPhone = c.phone ? String(c.phone).replace(/\D/g, '') : '';
                      const waPhone = (cleanedPhone.length === 10 && cleanedPhone.startsWith('3')) ? '39' + cleanedPhone : cleanedPhone;

                      return (
                        <div
                          key={c.id}
                          className={`p-3.5 rounded-2xl border transition-all space-y-2.5 ${
                            item.isCompleted
                              ? 'bg-slate-50 border-slate-200 opacity-70'
                              : item.isToday
                              ? 'bg-amber-50/70 border-amber-300 ring-2 ring-amber-200/60 shadow-3xs'
                              : item.isOverdue
                              ? 'bg-rose-50/70 border-rose-300 shadow-3xs'
                              : 'bg-white border-slate-200 hover:border-slate-300 shadow-3xs'
                          }`}
                        >
                          {/* Top Row: Name, Status badge & WhatsApp */}
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="text-xs font-black text-slate-900">
                                  {c.contactName}
                                </h4>
                                {item.isCompleted ? (
                                  <span className="text-[9px] font-bold bg-emerald-100 text-emerald-800 px-1.5 py-0.2 rounded-full">
                                    ✓ Completato
                                  </span>
                                ) : item.isToday ? (
                                  <span className="text-[9px] font-black bg-amber-400 text-amber-950 px-2 py-0.2 rounded-full animate-pulse">
                                    🚨 Oggi!
                                  </span>
                                ) : item.isOverdue ? (
                                  <span className="text-[9px] font-black bg-rose-100 text-rose-800 px-2 py-0.2 rounded-full">
                                    ⚠️ {Math.abs(item.diffDays)} gg fa
                                  </span>
                                ) : (
                                  <span className="text-[9px] font-bold bg-sky-100 text-sky-800 px-2 py-0.2 rounded-full">
                                    ⏰ Tra {item.diffDays} gg
                                  </span>
                                )}
                              </div>
                              <p className="text-[10px] text-slate-500 font-mono mt-0.5">
                                Previsto per: {new Date(c.reminderDate! + 'T00:00:00').toLocaleDateString('it-IT', { day: 'numeric', month: 'short', year: 'numeric' })}
                              </p>
                            </div>

                            {c.phone && (
                              <a
                                href={`https://wa.me/${waPhone}`}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center justify-center w-7 h-7 rounded-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 transition-colors shrink-0"
                                title="Apri WhatsApp"
                              >
                                <svg className="w-4 h-4 fill-emerald-600" viewBox="0 0 24 24">
                                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946C.062 5.248 5.311 0 11.786 0c3.137.001 6.086 1.222 8.303 3.442 2.218 2.22 3.437 5.17 3.437 8.307-.005 6.486-5.253 11.732-11.73 11.732-2.008-.002-3.98-.517-5.732-1.496L0 24zm6.59-4.846c1.6.95 3.188 1.449 4.825 1.451 5.316 0 9.64-4.32 9.643-9.637.002-2.578-1.002-5.001-2.825-6.825C16.467 2.328 14.048 1.326 11.47 1.326 6.155 1.326 1.83 5.645 1.828 10.963c0 1.701.447 3.361 1.295 4.837l-.953 3.477 3.564-.934zm11.332-6.52c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.521.151-.172.2-.296.3-.495.099-.198.05-.371-.025-.521-.075-.148-.669-1.611-.916-2.206-.242-.579-.487-.501-.669-.51l-.57-.01c-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347z"/>
                                </svg>
                              </a>
                            )}
                          </div>

                          {/* Reason note */}
                          <div className="text-[11px] text-slate-600 bg-white/70 p-2 rounded-xl border border-slate-150 italic">
                            &quot;{c.reminderNote || 'Follow-up contatto'}&quot;
                          </div>

                          {/* Actions */}
                          <div className="flex items-center justify-between gap-1 pt-1 border-t border-slate-150/60">
                            <div className="flex gap-1.5">
                              <button
                                type="button"
                                onClick={() => handlePatchReminder(c.id, { completed: !item.isCompleted })}
                                className={`text-[10px] font-bold px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                                  item.isCompleted
                                    ? 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                                    : 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-3xs'
                                }`}
                              >
                                {item.isCompleted ? '↺ Riapri' : '✓ Fatto'}
                              </button>
                              <button
                                type="button"
                                onClick={() => handlePatchReminder(c.id, { snoozeDays: 3 })}
                                className="text-[10px] font-bold px-2 py-1 bg-white hover:bg-amber-50 text-slate-700 border border-slate-250 rounded-lg transition-all cursor-pointer"
                                title="Posticipa di 3 giorni"
                              >
                                +3gg
                              </button>
                              <button
                                type="button"
                                onClick={() => handlePatchReminder(c.id, { snoozeDays: 7 })}
                                className="text-[10px] font-bold px-2 py-1 bg-white hover:bg-amber-50 text-slate-700 border border-slate-250 rounded-lg transition-all cursor-pointer"
                                title="Posticipa di 7 giorni"
                              >
                                +7gg
                              </button>
                            </div>

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedContactForDetail(c);
                                setIsRemindersDrawerOpen(false);
                              }}
                              className="text-[10px] font-bold text-amber-700 hover:text-amber-800 underline cursor-pointer"
                            >
                              Vedi Scheda
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                {/* Footer */}
                <div className="p-4 bg-slate-50 border-t border-slate-200 flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsRemindersDrawerOpen(false);
                      setIsContactsDbOpen(true);
                    }}
                    className="flex-1 bg-amber-500 hover:bg-amber-600 text-white font-extrabold text-xs py-2.5 rounded-xl transition-all shadow-3xs cursor-pointer text-center"
                  >
                    Gestisci nel Database Completo
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsRemindersDrawerOpen(false)}
                    className="bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold text-xs px-4 py-2.5 rounded-xl transition-all cursor-pointer"
                  >
                    Chiudi
                  </button>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Floating reminder alert badge on website */}
      {isLoggedIn && currentCoachId && urgentReminders.length > 0 && !hasDismissedTodayReminderAlert && (
        <div className="fixed bottom-5 right-5 z-[80] max-w-sm bg-white rounded-2xl shadow-2xl border border-rose-300 p-4 animate-slide-in text-left flex items-start gap-3 shadow-rose-900/10">
          <div className="w-9 h-9 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center font-bold text-lg shrink-0">
            🔔
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-black text-slate-900">
                Hai {urgentReminders.length} {urgentReminders.length === 1 ? 'promemoria per oggi' : 'promemoria per oggi'}!
              </h4>
              <button
                type="button"
                onClick={() => setHasDismissedTodayReminderAlert(true)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>
            <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-2">
              {urgentReminders[0].contact.contactName}: {urgentReminders[0].contact.reminderNote || 'Follow-up programmato'}
            </p>
            <div className="flex gap-2 mt-2.5">
              <button
                type="button"
                onClick={() => {
                  setIsRemindersDrawerOpen(true);
                  setHasDismissedTodayReminderAlert(true);
                }}
                className="bg-amber-500 hover:bg-amber-600 text-white text-[10px] font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer shadow-3xs"
              >
                Visualizza Promemoria
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsContactsDbOpen(true);
                  setContactsTabFilter('urgent');
                  setHasDismissedTodayReminderAlert(true);
                }}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-[10px] font-bold px-2.5 py-1.5 rounded-xl transition-all cursor-pointer"
              >
                Apri nel Database
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Drawer: NOTIFICATION CENTER */}
      {isNotificationsOpen && (
        <div className="fixed inset-0 z-[100] overflow-hidden">
          {/* Overlay backdrop */}
          <div 
            className="absolute inset-0 bg-slate-900/40 backdrop-blur-xs transition-opacity animate-fade-in"
            onClick={() => setIsNotificationsOpen(false)}
          />

          <div className="absolute inset-y-0 right-0 max-w-full flex">
            {/* Slide-over panel */}
            <div className="w-screen max-w-md bg-white shadow-2xl border-l border-slate-200 flex flex-col h-full animate-slide-in text-left">
              {/* Header */}
              <div className="px-6 py-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-600">
                    <Bell className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="font-display font-black text-slate-900 text-sm tracking-tight uppercase">
                      Centro Notifiche
                    </h3>
                    <p className="text-[10px] text-slate-500 font-medium">
                      Hai {unreadCount} {unreadCount === 1 ? 'notifica non letta' : 'notifiche non lette'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setIsNotificationsOpen(false)}
                  className="rounded-lg p-1 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* List body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4">
                {coachNotifications.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center p-8 space-y-3">
                    <div className="w-12 h-12 rounded-full bg-slate-50 border border-slate-100 flex items-center justify-center text-slate-400 text-lg">
                      📭
                    </div>
                    <div>
                      <p className="font-bold text-slate-800 text-xs">Nessuna notifica</p>
                      <p className="text-[10px] text-slate-400 max-w-[200px] mt-1 leading-normal">
                        Non ci sono ancora messaggi o comunicazioni per te.
                      </p>
                    </div>
                  </div>
                ) : (
                  [...coachNotifications]
                    .sort((a, b) => b.timestamp - a.timestamp)
                    .map(n => {
                      const isRead = !currentCoachId || (n.readBy && n.readBy.includes(currentCoachId));
                      return (
                        <div 
                          key={n.id}
                          onClick={() => {
                            if (!isRead && currentCoachId) {
                              handleMarkAsRead(n.id);
                            }
                          }}
                          className={`p-4 rounded-xl border transition-all cursor-pointer relative ${
                            isRead 
                              ? 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50' 
                              : 'bg-emerald-50/40 border-emerald-200 text-slate-900 hover:bg-emerald-50/60 ring-1 ring-emerald-100'
                          }`}
                        >
                          {!isRead && (
                            <span className="absolute top-4 right-4 w-2.5 h-2.5 bg-emerald-600 rounded-full border-2 border-white ring-1 ring-emerald-300" />
                          )}
                          <div className="pr-4 space-y-1">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                                da {n.senderName}
                              </span>
                              <span className="text-slate-300">•</span>
                              <span className="text-[9px] text-slate-400 font-mono">
                                {new Date(n.timestamp).toLocaleDateString('it-IT')} {new Date(n.timestamp).toLocaleTimeString('it-IT', { hour: '2-digit', minute: '2-digit' })}
                              </span>
                              {n.recipientId === 'all' && (
                                <>
                                  <span className="text-slate-300">•</span>
                                  <span className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider">
                                    Tutti i Coach
                                  </span>
                                </>
                              )}
                            </div>
                            <h4 className="text-xs font-bold font-sans tracking-tight leading-snug">
                              {n.title}
                            </h4>
                            <p className="text-[11px] text-slate-500 leading-relaxed whitespace-pre-line pt-0.5">
                              {n.message}
                            </p>
                          </div>
                          
                          {/* Mark as read button if unread */}
                          {!isRead && (
                            <div className="mt-2.5 pt-2 border-t border-emerald-100/60 flex justify-end">
                              <button
                                type="button"
                                className="text-[10px] font-bold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 cursor-pointer"
                              >
                                <Check className="w-3 h-3" /> Segna come letto
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })
                )}
              </div>

              {/* Footer */}
              <div className="p-6 bg-slate-50 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setIsNotificationsOpen(false)}
                  className="w-full bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs py-2.5 rounded-xl transition-all shadow-xs cursor-pointer text-center"
                >
                  Chiudi Centro Notifiche
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Modal: UTILITY CATEGORIZED DISPLAY */}
      {selectedUtilityCategory && (() => {
        const categoryLabels: Record<string, string> = {
          locandine: 'Locandine',
          startup: 'Start Up',
          listino: 'Listino prezzi aggiornato',
          regolamento: 'Regolamento del Club'
        };
        const categoryIcons: Record<string, string> = {
          locandine: '🖼️',
          startup: '🚀',
          listino: '💰',
          regolamento: '📄'
        };
        
        const filteredUtilities = utilities.filter(u => u.category === selectedUtilityCategory);

        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-left">
            <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-slate-200 flex flex-col max-h-[90vh] animate-scale-up">
              {/* Header */}
              <div className="px-6 py-5 bg-slate-50 border-b border-slate-200 flex items-center justify-between rounded-t-2xl">
                <div className="flex items-center gap-2.5">
                  <span className="text-xl">{categoryIcons[selectedUtilityCategory]}</span>
                  <div>
                    <h3 className="font-display font-black text-slate-900 text-sm tracking-tight uppercase">
                      {categoryLabels[selectedUtilityCategory]}
                    </h3>
                    <p className="text-[10px] text-slate-500 font-medium">
                      Risorse e utility condivise per gli operatori
                    </p>
                  </div>
                </div>
                <button 
                  onClick={() => setSelectedUtilityCategory(null)}
                  className="text-slate-400 hover:text-slate-600 font-bold text-sm p-1 cursor-pointer hover:bg-slate-100 rounded-lg transition-colors"
                >
                  ✕
                </button>
              </div>

              {/* Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {selectedUtilityCategory === 'regolamento' && (
                  <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-4">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5 pb-2 border-b border-slate-200">
                      📝 Testo del Regolamento Ufficiale
                    </h4>
                    {isEditingRegolamento ? (
                      <div className="space-y-3">
                        <textarea
                          rows={10}
                          value={editRegolamentoValue}
                          onChange={(e) => setEditRegolamentoValue(e.target.value)}
                          className="w-full text-xs border border-slate-200 rounded-xl p-3 outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 font-medium bg-white text-slate-800"
                          placeholder="Scrivi qui le regole..."
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            disabled={actionLoading}
                            onClick={() => handleSaveRegolamento(editRegolamentoValue)}
                            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-4 py-2 rounded-xl transition-colors cursor-pointer"
                          >
                            {actionLoading ? 'Salvataggio...' : 'Salva Regolamento'}
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setIsEditingRegolamento(false);
                              setEditRegolamentoValue(regolamento);
                            }}
                            className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs px-4 py-2 rounded-xl transition-colors cursor-pointer"
                          >
                            Annulla
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3">
                        <div className="text-slate-700 text-xs leading-relaxed whitespace-pre-line font-medium bg-white p-4 rounded-xl border border-slate-150 shadow-3xs max-h-96 overflow-y-auto">
                          {regolamento || 'Nessun regolamento configurato.'}
                        </div>
                        {isAdminMode && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditRegolamentoValue(regolamento);
                              setIsEditingRegolamento(true);
                            }}
                            className="inline-flex items-center gap-1 bg-slate-900 hover:bg-slate-800 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer shadow-sm"
                          >
                            ✏️ Modifica Testo Regolamento
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Section title for attachments if in 'regolamento' category */}
                {selectedUtilityCategory === 'regolamento' && (
                  <div className="border-t border-slate-200 pt-4 flex items-center justify-between">
                    <h4 className="text-xs font-black uppercase tracking-wider text-slate-500 flex items-center gap-1.5">
                      📎 Documenti o Link Allegati al Regolamento
                    </h4>
                    {isAdminMode && (
                      <button
                        onClick={() => setIsAddUtilityModalOpen(true)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3 py-2 rounded-lg transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                      >
                        <Plus className="w-4 h-4" />
                        Inserisci Allegato/Link
                      </button>
                    )}
                  </div>
                )}

                {/* Admin insert trigger for other categories */}
                {isAdminMode && selectedUtilityCategory !== 'regolamento' && (
                  <div className="flex justify-end">
                    <button
                      onClick={() => setIsAddUtilityModalOpen(true)}
                      className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-3 py-2 rounded-lg transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      Inserisci {selectedUtilityCategory === 'listino' ? 'Listino' : selectedUtilityCategory === 'locandine' ? 'Locandina' : 'Risorsa'}
                    </button>
                  </div>
                )}

                {filteredUtilities.length === 0 ? (
                  <div className="text-center py-16 text-slate-400 italic text-xs bg-slate-50 rounded-xl border border-dashed border-slate-200">
                    Nessuna risorsa presente in questa sezione.
                    {isAdminMode && (
                      <p className="text-[11px] text-slate-500 mt-2 not-italic font-bold">
                        Clicca su "Inserisci" in alto per aggiungere un documento, foto o link.
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="grid sm:grid-cols-2 gap-4">
                    {filteredUtilities.map(item => {
                      const isImage = item.type === 'file' && (item.url.startsWith('data:image/') || item.url.includes('.jpg') || item.url.includes('.png'));
                      return (
                        <div key={item.id} className="border border-slate-200 rounded-xl bg-white p-4 flex flex-col justify-between gap-3 shadow-3xs hover:border-slate-300 hover:shadow-2xs transition-all relative">
                          {/* Title and Icon */}
                          <div className="space-y-2">
                            <div className="flex items-start justify-between gap-2">
                              <div className="flex items-center gap-2">
                                <div className="p-1.5 rounded-lg bg-slate-100 text-slate-500">
                                  {item.type === 'file' ? (
                                    isImage ? <Image className="w-4 h-4 text-emerald-600" /> : <FileText className="w-4 h-4 text-blue-600" />
                                  ) : (
                                    <Link className="w-4 h-4 text-amber-600" />
                                  )}
                                </div>
                                <span className="text-[10px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                                  {item.type === 'file' ? 'File' : 'Link'}
                                </span>
                              </div>

                              {/* Admin Delete */}
                              {isAdminMode && (
                                <button
                                  onClick={() => handleDeleteUtility(item.id)}
                                  className="text-slate-300 hover:text-red-600 p-1 rounded-lg hover:bg-red-50 transition-colors cursor-pointer"
                                  title="Elimina"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>

                            <h4 className="text-xs font-bold text-slate-800 leading-snug line-clamp-2">
                              {item.title}
                            </h4>

                            {/* Image Preview */}
                            {isImage && (
                              <div className="border border-slate-150 rounded-lg overflow-hidden bg-slate-50 h-28 flex items-center justify-center">
                                <img 
                                  src={item.url} 
                                  alt={item.title} 
                                  className="h-full w-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              </div>
                            )}

                            {/* Document File Name info */}
                            {item.type === 'file' && !isImage && (
                              <div className="text-[10px] text-slate-400 bg-slate-50 px-2.5 py-1.5 rounded border border-slate-100 font-mono truncate">
                                📁 {item.fileName || 'documento.pdf'}
                              </div>
                            )}
                          </div>

                          {/* Action Button */}
                          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[10px] text-slate-400">
                            <span>
                              {new Date(item.uploadedAt).toLocaleDateString('it-IT')}
                            </span>
                            
                            {item.type === 'file' ? (
                              <a
                                href={item.url}
                                download={item.fileName || 'risorsa'}
                                className="bg-slate-800 hover:bg-slate-900 text-white font-extrabold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                              >
                                <Upload className="w-3 h-3 rotate-180" /> Scarica
                              </a>
                            ) : (
                              <a
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold px-3 py-1.5 rounded-lg transition-colors flex items-center gap-1 cursor-pointer"
                              >
                                <ExternalLink className="w-3 h-3" /> Visita
                              </a>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex justify-end rounded-b-2xl">
                <button
                  onClick={() => setSelectedUtilityCategory(null)}
                  className="bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs px-4 py-2 rounded-xl transition-all cursor-pointer"
                >
                  Chiudi
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Modal: ADD UTILITY */}
      {isAddUtilityModalOpen && selectedUtilityCategory && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-[120] animate-fade-in text-left">
          <div className="bg-white rounded-2xl max-w-sm w-full shadow-2xl border border-slate-200 p-6 space-y-4 animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-display font-bold text-sm uppercase text-slate-900 tracking-tight flex items-center gap-1.5">
                <Plus className="w-5 h-5 text-emerald-600" /> Aggiungi Elemento
              </h3>
              <button 
                onClick={() => {
                  setIsAddUtilityModalOpen(false);
                  setNewUtilityTitle('');
                  setNewUtilityUrl('');
                  setNewUtilityFileName('');
                }}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddUtility} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">
                  Titolo / Nome Risorsa
                </label>
                <input
                  type="text"
                  required
                  placeholder="Es. Brochure Luglio 2026, Listino Aggiornato"
                  value={newUtilityTitle}
                  onChange={(e) => setNewUtilityTitle(e.target.value)}
                  className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 outline-none focus:ring-1 focus:ring-emerald-500 font-bold text-slate-800"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide mb-1.5">
                  Tipo di Risorsa
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNewUtilityType('link');
                      setNewUtilityUrl('');
                      setNewUtilityFileName('');
                    }}
                    className={`py-2 text-xs font-bold border rounded-lg transition-all cursor-pointer ${
                      newUtilityType === 'link'
                        ? 'border-emerald-600 text-emerald-700 bg-emerald-50'
                        : 'border-slate-200 text-slate-600 bg-slate-50 hover:bg-slate-100'
                    }`}
                  >
                    🔗 Link / URL
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setNewUtilityType('file');
                      setNewUtilityUrl('');
                      setNewUtilityFileName('');
                    }}
                    className={`py-2 text-xs font-bold border rounded-lg transition-all cursor-pointer ${
                      newUtilityType === 'file'
                        ? 'border-emerald-600 text-emerald-700 bg-emerald-50'
                        : 'border-slate-200 text-slate-600 bg-slate-50 hover:bg-slate-100'
                    }`}
                  >
                    📁 Carica File
                  </button>
                </div>
              </div>

              {newUtilityType === 'link' ? (
                <div className="space-y-1 animate-fade-in">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">
                    Incolla l'URL del Link (Google Drive, Dropbox, ecc.)
                  </label>
                  <input
                    type="url"
                    required
                    placeholder="https://drive.google.com/..."
                    value={newUtilityUrl}
                    onChange={(e) => setNewUtilityUrl(e.target.value)}
                    className="w-full text-xs bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 outline-none focus:ring-1 focus:ring-emerald-500 font-mono text-slate-600"
                  />
                </div>
              ) : (
                <div className="space-y-1 animate-fade-in">
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-wide">
                    Seleziona File / Foto (Max 800KB)
                  </label>
                  <div className="border border-dashed border-slate-300 rounded-xl bg-slate-50 hover:bg-slate-100/80 p-5 transition-all text-center relative cursor-pointer">
                    <input
                      type="file"
                      onChange={handleUtilityFileChange}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                      accept="image/*,application/pdf,.doc,.docx"
                    />
                    <Upload className="w-6 h-6 text-slate-400 mx-auto mb-2" />
                    {newUtilityFileName ? (
                      <div className="space-y-0.5">
                        <p className="text-[11px] font-bold text-emerald-600 truncate max-w-[250px] mx-auto">
                          ✅ {newUtilityFileName}
                        </p>
                        <p className="text-[9px] text-slate-400">Clicca o trascina per sostituire</p>
                      </div>
                    ) : (
                      <div>
                        <p className="text-[11px] font-bold text-slate-600">Trascina o Clicca per caricare</p>
                        <p className="text-[9px] text-slate-400 mt-0.5">Foto, PDF, Word (Max 800KB)</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddUtilityModalOpen(false);
                    setNewUtilityTitle('');
                    setNewUtilityUrl('');
                    setNewUtilityFileName('');
                  }}
                  className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs font-bold py-2.5 rounded-lg transition-colors cursor-pointer text-center"
                >
                  Annulla
                </button>
                <button
                  type="submit"
                  disabled={isSavingUtility}
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-2.5 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm shadow-emerald-600/10"
                >
                  {isSavingUtility ? 'Salvataggio...' : 'Salva Elemento'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: WHATSAPP NOTIFICATION FORWARDER PROMPT */}
      {justSentNotification && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in text-left">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 p-6 space-y-4 animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-display font-black text-slate-900 text-sm tracking-tight uppercase flex items-center gap-1.5">
                  <span>📱</span> Invia anche su WhatsApp
                </h3>
                <p className="text-[10px] text-slate-500 mt-0.5">
                  Fai apparire la comunicazione come notifica push sul telefono dei Coach!
                </p>
              </div>
              <button 
                onClick={() => setJustSentNotification(null)}
                className="text-slate-400 hover:text-slate-600 font-bold text-sm p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 bg-slate-50 p-4 rounded-xl border border-slate-200/50">
              <span className="text-[10px] bg-slate-200 text-slate-700 px-2 py-0.5 rounded font-black uppercase tracking-wide">
                Messaggio Inviato In-App:
              </span>
              <div className="mt-1">
                <h4 className="text-xs font-bold text-slate-800">{justSentNotification.title}</h4>
                <p className="text-[10.5px] text-slate-500 line-clamp-3 mt-1 leading-normal whitespace-pre-line">
                  {justSentNotification.message}
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {/* Group share button option */}
              <div className="pb-2 border-b border-slate-100">
                <a
                  href={getWhatsAppGroupLink(justSentNotification.title, justSentNotification.message)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs py-2.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer text-center"
                  onClick={() => setJustSentNotification(null)}
                >
                  <span>👥</span> Invia sul gruppo
                </a>
              </div>

              <p className="text-xs font-bold text-slate-600 pt-1">
                Oppure invia ai singoli coach:
              </p>

              {justSentNotification.recipientId === 'all' ? (
                <div className="space-y-2 max-h-[200px] overflow-y-auto pr-1">
                  {coaches.filter(c => !c.isAdmin).length === 0 ? (
                    <span className="text-[11px] text-slate-400 italic">Nessun coach a cui inviare.</span>
                  ) : (
                    coaches.filter(c => !c.isAdmin).map(c => {
                      const waLink = c.phone ? getWhatsAppLink(c.phone, justSentNotification.title, justSentNotification.message) : '';
                      return (
                        <div key={c.id} className="flex items-center justify-between gap-2 p-2 rounded-lg bg-slate-50 border border-slate-150 text-xs">
                          <span className="font-bold text-slate-700">{c.name}</span>
                          {waLink ? (
                            <a
                              href={waLink}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-[10px] px-3 py-1.5 rounded-md transition-all shadow-3xs flex items-center gap-1.5 cursor-pointer"
                            >
                              <span>💬</span> WhatsApp
                            </a>
                          ) : (
                            <span className="text-[10px] text-red-500 italic">Nessun num.</span>
                          )}
                        </div>
                      );
                    })
                  )}
                </div>
              ) : (
                <div>
                  {(() => {
                    const rc = coaches.find(c => c.id === justSentNotification.recipientId);
                    if (!rc) return <span className="text-xs text-slate-400">Coach destinatario non trovato.</span>;
                    if (!rc.phone) {
                      return (
                        <div className="p-3 bg-red-50 border border-red-100 rounded-xl text-[11px] text-red-700">
                          ⚠️ Il coach <strong>{rc.name}</strong> non ha configurato un numero di telefono. Non puoi inviare su WhatsApp.
                        </div>
                      );
                    }
                    return (
                      <a
                        href={getWhatsAppLink(rc.phone, justSentNotification.title, justSentNotification.message)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs py-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                        onClick={() => setJustSentNotification(null)}
                      >
                        <span>💬</span> Invia a {rc.name} su WhatsApp Ora
                      </a>
                    );
                  })()}
                </div>
              )}
            </div>

            <div className="pt-2 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setJustSentNotification(null)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-bold text-xs px-4 py-2 rounded-lg transition-all cursor-pointer"
              >
                Chiudi
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Admin Slot Chronology & Audit History */}
      {isAdminMode && chronologySlotModal && (() => {
        const liveSlot = summaries.find(s => s.slotId === chronologySlotModal.slotId) || chronologySlotModal;
        const chronologicalBookings = [...liveSlot.bookings].sort((a, b) => (a.timestamp || 0) - (b.timestamp || 0));

        const actionBadge = (action: BookingAuditLog['action']) => {
          switch (action) {
            case 'created':
              return { label: 'Aggiunto', cls: 'bg-emerald-50 text-emerald-700 border-emerald-200' };
            case 'created_public':
              return { label: 'Link Cliente', cls: 'bg-indigo-50 text-indigo-700 border-indigo-200' };
            case 'updated':
              return { label: 'Modificato', cls: 'bg-amber-50 text-amber-700 border-amber-200' };
            case 'deleted':
              return { label: 'Eliminato', cls: 'bg-red-50 text-red-700 border-red-200' };
          }
        };

        return (
          <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in">
            <div className="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full max-h-[88vh] flex flex-col shadow-2xl overflow-hidden">
              {/* Header */}
              <div className="p-5 border-b border-slate-100 flex items-start justify-between gap-3 bg-slate-50/70">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-indigo-100 text-indigo-700">
                      <ListOrdered className="w-4 h-4" />
                    </span>
                    <h3 className="font-display font-bold text-slate-900 text-base">
                      Ordine Cronologico &amp; Storico Turno
                    </h3>
                  </div>
                  <p className="text-xs text-slate-500 mt-1">
                    {getItalianDayName(liveSlot.date)} {formatItalianDateWithYear(liveSlot.date)} • ore <strong>{liveSlot.time}</strong> ({liveSlot.confirmedCount}/12 confermati{liveSlot.reserveCount > 0 ? `, +${liveSlot.reserveCount} riserve` : ''})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setChronologySlotModal(null)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/70 transition-colors cursor-pointer"
                  title="Chiudi"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Modal Sub-tabs */}
              <div className="px-5 pt-3 border-b border-slate-200 flex items-center gap-2 bg-white">
                <button
                  type="button"
                  onClick={() => setChronologyModalTab('order')}
                  className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                    chronologyModalTab === 'order'
                      ? 'border-indigo-600 text-indigo-700'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <ListOrdered className="w-3.5 h-3.5" />
                  Ordine di Inserimento ({chronologicalBookings.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setChronologyModalTab('history');
                    fetchBookingLogs(liveSlot.slotId);
                  }}
                  className={`pb-2.5 px-3 text-xs font-bold border-b-2 transition-colors cursor-pointer flex items-center gap-1.5 ${
                    chronologyModalTab === 'history'
                      ? 'border-indigo-600 text-indigo-700'
                      : 'border-transparent text-slate-500 hover:text-slate-700'
                  }`}
                >
                  <History className="w-3.5 h-3.5" />
                  Storico Modifiche ({slotAuditLogs.length})
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-5 overflow-y-auto flex-1 space-y-3">
                {chronologyModalTab === 'order' ? (
                  <>
                    <div className="p-2.5 rounded-xl bg-indigo-50/70 border border-indigo-100 text-[11px] text-indigo-900">
                      Elenco ordinato <strong>esclusivamente per data e ora di inserimento</strong> (dal primo all&apos;ultimo). Ricorda che nella coda intelligente i primi 4 ospiti di ogni coach hanno priorità rispetto al 5°+ ospite di altri coach.
                    </div>

                    {chronologicalBookings.length === 0 ? (
                      <div className="py-10 text-center text-xs text-slate-400 italic">
                        Nessun ospite attualmente presente in questo turno.
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {chronologicalBookings.map((booking, idx) => {
                          const guestCoach = coaches.find(c => c.id === booking.coachId);
                          const coachStyles = getCoachColorClasses(guestCoach?.color || 'indigo');
                          const isConfirmed = booking.status === 'confermato';
                          const isQuotaPrioritaria = booking.coachIndex < 4;

                          return (
                            <div
                              key={booking.id}
                              className={`p-3 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 ${
                                isConfirmed
                                  ? 'bg-white border-slate-200'
                                  : 'bg-amber-50/40 border-amber-200/80'
                              }`}
                            >
                              <div className="flex items-start sm:items-center gap-3 min-w-0">
                                <span className="font-mono font-extrabold text-xs bg-slate-800 text-white rounded-lg px-2 py-1 min-w-[34px] text-center shrink-0">
                                  {idx + 1}°
                                </span>
                                <div className="min-w-0 space-y-1">
                                  <div className="flex items-center gap-1.5 flex-wrap">
                                    <span className="text-xs font-extrabold text-slate-900">
                                      {booking.guestName}
                                    </span>
                                    {booking.pairGuestName && (
                                      <span className="text-[10px] font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 rounded">
                                        Insieme a {booking.pairGuestName}
                                      </span>
                                    )}
                                    <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded border ${
                                      isConfirmed
                                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                        : 'bg-amber-100 text-amber-800 border-amber-300'
                                    }`}>
                                      {isConfirmed ? 'Confermato' : 'Riserva'}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-1.5 flex-wrap text-[10px]">
                                    <span className={`px-1.5 py-0.5 rounded font-semibold border ${coachStyles.bg} ${coachStyles.text} ${coachStyles.border}`}>
                                      Coach {guestCoach?.name || 'Sconosciuto'}
                                    </span>
                                    <span className="text-slate-500 font-semibold">
                                      Ospite #{booking.coachIndex + 1}
                                    </span>
                                    <span className={`px-1.5 py-0.5 rounded font-semibold ${
                                      isQuotaPrioritaria
                                        ? 'bg-slate-100 text-slate-600'
                                        : 'bg-purple-50 text-purple-700 border border-purple-200'
                                    }`}>
                                      {isQuotaPrioritaria ? 'Quota prioritaria (1-4)' : 'Oltre quota (5°+)'}
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="sm:text-right shrink-0 pl-11 sm:pl-0">
                                <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-slate-700 bg-slate-50 border border-slate-200 px-2 py-1 rounded-lg">
                                  <Clock className="w-3 h-3 text-slate-400" />
                                  {formatBookingTimeFull(booking.timestamp)}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                ) : (
                  <>
                    {slotAuditLogsError && (
                      <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-700 font-semibold">
                        {slotAuditLogsError}
                      </div>
                    )}
                    {isLoadingSlotLogs ? (
                      <div className="py-10 text-center text-xs text-slate-500 font-semibold">
                        Caricamento storico modifiche del turno...
                      </div>
                    ) : slotAuditLogs.length === 0 ? (
                      <div className="py-10 text-center border border-dashed border-slate-200 rounded-xl bg-slate-50/50 space-y-1">
                        <p className="text-xs font-bold text-slate-600">Nessuna operazione registrata per questo turno</p>
                        <p className="text-[11px] text-slate-400">
                          Inserimenti, modifiche nome e cancellazioni per questo turno saranno visibili qui.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-2">
                        {slotAuditLogs.map(log => {
                          const badge = actionBadge(log.action);
                          return (
                            <div
                              key={log.id}
                              className="p-3 rounded-xl border border-slate-200 bg-white flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                            >
                              <div className="space-y-1 min-w-0">
                                <div className="flex items-center gap-1.5 flex-wrap">
                                  <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded-md border ${badge.cls}`}>
                                    {badge.label}
                                  </span>
                                  <span className="text-xs font-extrabold text-slate-900">{log.guestName}</span>
                                  <span className="text-[10px] font-semibold text-slate-500">
                                    (Coach {log.coachName})
                                  </span>
                                </div>
                                <div className="text-[11px] text-slate-600">
                                  <span className="font-semibold text-slate-500">Da:</span> {log.actorName}
                                  {log.details && <span className="text-slate-500"> • {log.details}</span>}
                                </div>
                              </div>
                              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-slate-700 bg-slate-50 border border-slate-200 px-2 py-1 rounded-lg shrink-0 self-start sm:self-center">
                                <Clock className="w-3 h-3 text-slate-400" />
                                {formatBookingTimeFull(log.timestamp)}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-slate-100 bg-slate-50/70 flex justify-end">
                <button
                  type="button"
                  onClick={() => setChronologySlotModal(null)}
                  className="bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs px-4 py-2 rounded-lg transition-colors cursor-pointer"
                >
                  Chiudi
                </button>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Native-app-style Mobile Bottom Navigation Bar */}
      {(isLoggedIn || isAdminMode) && (
        <MobileBottomNav
          activeTab={activeTab}
          onSelectTab={setActiveTab}
          isAdminMode={isAdminMode}
        />
      )}

      {/* Offline Connectivity Banner */}
      <OfflineIndicator />

    </div>
  );
}

// Separate modular component to manage inline row states
interface PendingRegistrationRowProps {
  key?: any;
  reg: any;
  onApprove: (id: string, color: string, pin: string) => Promise<void>;
  onReject: (id: string) => Promise<void>;
  actionLoading: boolean;
}

function PendingRegistrationRow({ reg, onApprove, onReject, actionLoading }: PendingRegistrationRowProps) {
  const [pin, setPin] = useState('');

  return (
    <div className="p-4 border border-slate-200 rounded-xl bg-slate-50/50 hover:bg-slate-50 transition-all flex flex-col md:flex-row gap-4 justify-between items-start md:items-center">
      <div className="space-y-1.5 flex-1 text-left">
        <div className="flex items-center gap-2">
          <span className="font-bold text-sm text-slate-800">{reg.name}</span>
          <span className="text-[10px] bg-amber-50 text-amber-700 px-2 py-0.5 rounded-md font-bold border border-amber-200">
            In Attesa
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-4 gap-y-1 text-xs text-slate-600">
          <div><span className="font-semibold text-slate-400">Cellulare:</span> {reg.phone}</div>
          <div><span className="font-semibold text-slate-400">Email:</span> {reg.email}</div>
          <div className="sm:col-span-2"><span className="font-semibold text-slate-400">Sponsor:</span> {reg.sponsorName}</div>
          <div className="sm:col-span-2 text-[10px] text-slate-400 mt-0.5">
            Richiesta del: {new Date(reg.createdAt).toLocaleString('it-IT')}
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-2 w-full md:w-auto md:min-w-[200px] border-t md:border-t-0 pt-3 md:pt-0 border-slate-150">
        <div className="grid grid-cols-1 gap-2">
          <div>
            <label className="block text-[9px] font-bold text-slate-500 uppercase tracking-wide mb-1 text-left">
              PIN (opzionale)
            </label>
            <input
              type="password"
              maxLength={4}
              placeholder="4 cifre"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
              className="w-full text-xs text-center border border-slate-200 rounded-lg p-1.5 focus:ring-1 focus:ring-emerald-500 outline-none font-mono font-bold"
            />
          </div>
        </div>

        <div className="flex gap-2">
          <button
            onClick={() => onReject(reg.id)}
            disabled={actionLoading}
            className="flex-1 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-bold py-1.5 rounded-lg transition-colors cursor-pointer"
          >
            Rifiuta
          </button>
          <button
            onClick={() => onApprove(reg.id, 'emerald', pin)}
            disabled={actionLoading}
            className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold py-1.5 rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1"
          >
            <Check className="w-3 h-3" /> Approva
          </button>
        </div>
      </div>
    </div>
  );
}

interface MemberQuotaInputProps {
  member: Member;
  defaultQuota: number;
  onUpdate: (member: Member, amount: number | undefined) => void;
}

function MemberQuotaInput({ member, defaultQuota, onUpdate }: MemberQuotaInputProps) {
  const [localVal, setLocalVal] = useState<string>(
    member.quotaAmount !== undefined && member.quotaAmount !== null ? String(member.quotaAmount) : ''
  );

  // Sync state if member changes from outside
  useEffect(() => {
    setLocalVal(member.quotaAmount !== undefined && member.quotaAmount !== null ? String(member.quotaAmount) : '');
  }, [member.quotaAmount]);

  const handleBlurOrEnter = () => {
    const trimmed = localVal.trim();
    const parsed = trimmed === '' ? undefined : Number(trimmed);
    if (parsed !== member.quotaAmount) {
      onUpdate(member, parsed);
    }
  };

  return (
    <div className="flex items-center gap-1">
      <input
        type="number"
        min="1"
        placeholder={`${defaultQuota}`}
        value={localVal}
        onChange={(e) => setLocalVal(e.target.value)}
        onBlur={handleBlurOrEnter}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.currentTarget.blur();
          }
        }}
        className="w-16 text-xs bg-white border border-slate-200 rounded-lg p-1 text-center outline-none focus:ring-1 focus:ring-emerald-500 font-semibold font-mono text-slate-700"
      />
      <span className="text-[11px] text-slate-400 font-semibold">€</span>
    </div>
  );
}
