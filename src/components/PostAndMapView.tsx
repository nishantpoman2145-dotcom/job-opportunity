import { FormEvent, useCallback, useEffect, useState } from 'react';
import {
  APILoadingStatus,
  AdvancedMarker,
  InfoWindow,
  Map as GoogleMap,
  MapMouseEvent,
  Pin,
  useAdvancedMarkerRef,
  useApiLoadingStatus,
  useMap,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Building2,
  Crosshair,
  Home,
  MapPin,
  Navigation,
  PlusCircle,
  Search,
  Trash2,
} from 'lucide-react';
import { CAREER_TIERS, TIER_MAP } from '../data/careerData';
import { isQuotaError, useAutocompleteSuggestions } from '../hooks/useAutocompleteSuggestions';
import {
  CredentialLevel,
  JobListing,
  LatLngPoint,
  ShiftType,
  TierId,
  WorkEnvironment,
  WorkplaceType,
} from '../types/portal';

interface PostAndMapViewProps {
  jobs: JobListing[];
  hasApiKey: boolean;
  onAddJob: (job: JobListing) => void;
  onDeleteCustomJob: (jobId: string) => void;
  onSelectJob: (job: JobListing) => void;
}

const DEFAULT_VIEWPORT_CENTER: LatLngPoint = { lat: 20.5937, lng: 78.9629 };
const DEFAULT_VIEWPORT_ZOOM = 5;

function JobPinMarker({
  job,
  isSelected,
  onSelect,
  onOpenJob,
  onCloseInfo,
}: {
  job: JobListing;
  isSelected: boolean;
  onSelect: (job: JobListing) => void;
  onOpenJob: (job: JobListing) => void;
  onCloseInfo: () => void;
}) {
  const [markerRef, marker] = useAdvancedMarkerRef();

  if (!job.coordinates) return null;

  const isHousehold = job.workplaceType === 'household';
  const tier = TIER_MAP[job.tierId];

  return (
    <>
      <AdvancedMarker
        ref={markerRef}
        position={job.coordinates}
        title={`${job.title} — ${job.employer}`}
        onClick={() => onSelect(job)}
      >
        <Pin
          background={isHousehold ? '#059669' : '#2563eb'}
          borderColor={isHousehold ? '#065f46' : '#1e40af'}
          glyphColor="#ffffff"
          scale={isSelected ? 1.2 : 1}
        />
      </AdvancedMarker>

      {isSelected && marker && (
        <InfoWindow anchor={marker} maxWidth={260} onCloseClick={onCloseInfo}>
          <div className="p-1 space-y-1.5 text-slate-900">
            <p className="text-[11px] font-medium text-slate-500">
              {isHousehold ? 'Small House / Residence' : 'Company / Workplace'} · Tier{' '}
              {tier.tierNumber}
            </p>
            <p className="text-sm font-bold leading-snug">{job.title}</p>
            <p className="text-xs text-slate-700">{job.employer}</p>
            <p className="text-xs text-slate-500">{job.location}</p>
            <p className="text-xs font-semibold text-blue-700 tabular-nums-mono pt-0.5">
              {job.payDisplay}
            </p>
            <button
              type="button"
              onClick={() => onOpenJob(job)}
              className="mt-1 w-full py-1.5 px-3 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md transition-colors"
            >
              View &amp; Quick Apply
            </button>
          </div>
        </InfoWindow>
      )}
    </>
  );
}

function MapCameraController({
  focusTarget,
}: {
  focusTarget: { center: LatLngPoint; zoom: number; key: number } | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (!map || !focusTarget) return;
    map.panTo(focusTarget.center);
    map.setZoom(focusTarget.zoom);
  }, [map, focusTarget]);

  return null;
}

export function PostAndMapView({
  jobs,
  hasApiKey,
  onAddJob,
  onDeleteCustomJob,
  onSelectJob,
}: PostAndMapViewProps) {
  const apiStatus = useApiLoadingStatus();
  const placesLib = useMapsLibrary('places');

  // Location picker state
  const [workplaceType, setWorkplaceType] = useState<WorkplaceType>('household');
  const [searchInput, setSearchInput] = useState('');
  const [pickedLocationText, setPickedLocationText] = useState('');
  const [pickedCoordinates, setPickedCoordinates] = useState<LatLngPoint | null>(null);
  const [pickedPlaceId, setPickedPlaceId] = useState<string | undefined>(undefined);
  const [cameraFocus, setCameraFocus] = useState<{
    center: LatLngPoint;
    zoom: number;
    key: number;
  } | null>(null);

  // Employer / House job form fields
  const [employerName, setEmployerName] = useState('');
  const [jobTitle, setJobTitle] = useState('');
  const [tierId, setTierId] = useState<TierId>('tier-1');
  const [shiftType, setShiftType] = useState<ShiftType>('Flexible Student');
  const [hoursPerWeek, setHoursPerWeek] = useState('24 hrs / wk');
  const [payMonthly, setPayMonthly] = useState('14000');
  const [summary, setSummary] = useState('');
  const [formError, setFormError] = useState('');
  const [geoError, setGeoError] = useState('');

  // Map selection & filter
  const [selectedPinJob, setSelectedPinJob] = useState<JobListing | null>(null);
  const [pinTypeFilter, setPinTypeFilter] = useState<'all' | WorkplaceType>('all');

  const {
    suggestions,
    isLoading: isSearchingPlaces,
    error: autocompleteError,
    retry: retryAutocomplete,
    resetSession,
  } = useAutocompleteSuggestions(searchInput);

  const pinnedJobs = jobs.filter((job) => {
    if (!job.coordinates) return false;
    if (pinTypeFilter !== 'all' && job.workplaceType !== pinTypeFilter) return false;
    return true;
  });

  const handleSelectPlacePrediction = useCallback(
    async (suggestion: google.maps.places.AutocompleteSuggestion) => {
      if (!placesLib || !suggestion.placePrediction) return;
      const place = suggestion.placePrediction.toPlace();

      try {
        await place.fetchFields({
          fields: ['displayName', 'formattedAddress', 'location', 'viewport', 'id'],
        });

        const loc = place.location;
        if (loc) {
          const latLng: LatLngPoint = { lat: loc.lat(), lng: loc.lng() };
          setPickedCoordinates(latLng);
          setCameraFocus({ center: latLng, zoom: 15, key: Date.now() });
        }

        const label =
          place.formattedAddress ||
          place.displayName ||
          suggestion.placePrediction.text.text;
        setPickedLocationText(label);
        setPickedPlaceId(place.id);
        setSearchInput(label);
        setFormError('');
        resetSession();
      } catch (err: unknown) {
        if (isQuotaError(err)) {
          window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
        }
        setFormError('Could not load selected place coordinates. Try clicking on the map.');
        console.error('Place detail fetch failed:', err);
      }
    },
    [placesLib, resetSession]
  );

  const handleMapClick = useCallback((ev: MapMouseEvent) => {
    const latLng = ev.detail.latLng;
    if (!latLng) return;

    const coords: LatLngPoint = { lat: latLng.lat, lng: latLng.lng };
    setPickedCoordinates(coords);
    setPickedPlaceId(undefined);
    setSelectedPinJob(null);
    setFormError('');

    setPickedLocationText((prev) =>
      prev.trim().length > 0
        ? prev
        : `Pinned Spot (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`
    );
  }, []);

  const handleUseCurrentLocation = useCallback(() => {
    setGeoError('');
    if (!navigator.geolocation) {
      setGeoError('Browser location is unavailable. Search your address or click the map.');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const coords: LatLngPoint = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
        };
        setPickedCoordinates(coords);
        setPickedPlaceId(undefined);
        setCameraFocus({ center: coords, zoom: 16, key: Date.now() });
        setPickedLocationText(
          `Current Location (${coords.lat.toFixed(4)}, ${coords.lng.toFixed(4)})`
        );
        setFormError('');
      },
      () => {
        setGeoError('Location permission denied. Search your address or click directly on the map.');
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  }, []);

  function inferEnvironment(title: string, selectedTier: TierId): WorkEnvironment {
    const lower = title.toLowerCase();
    if (lower.includes('driver') || lower.includes('rider') || lower.includes('delivery')) {
      return 'driving';
    }
    if (selectedTier === 'tier-4' || lower.includes('manager') || lower.includes('supervisor')) {
      return 'leadership';
    }
    if (lower.includes('desk') || lower.includes('billing') || lower.includes('office')) {
      return 'desk';
    }
    return 'outdoor';
  }

  function inferCredential(selectedTier: TierId, env: WorkEnvironment): CredentialLevel {
    if (env === 'driving') return 'license';
    if (selectedTier === 'tier-4') return 'degree';
    if (selectedTier === 'tier-3') return 'diploma';
    return 'school';
  }

  function handlePublishLocation(e: FormEvent) {
    e.preventDefault();
    if (!employerName.trim()) {
      setFormError('Please enter your company, shop, or household name.');
      return;
    }
    if (!jobTitle.trim()) {
      setFormError('Please enter the worker or job role required (e.g. Watchman, Driver, Helper).');
      return;
    }
    if (!pickedCoordinates || !pickedLocationText.trim()) {
      setFormError(
        'Please pick your location by searching an address above or clicking directly on the map.'
      );
      return;
    }

    const numericPay = Math.max(3000, Number(payMonthly) || 14000);
    const environment = inferEnvironment(jobTitle, tierId);
    const requiredCredential = inferCredential(tierId, environment);

    const newJob: JobListing = {
      id: `custom-job-${Date.now()}`,
      title: jobTitle.trim(),
      tierId,
      categoryLabel:
        workplaceType === 'household' ? 'House & Local Support' : 'Company & Local Hiring',
      employer: employerName.trim(),
      workplaceType,
      location: pickedLocationText.trim(),
      coordinates: pickedCoordinates,
      placeId: pickedPlaceId,
      shiftType,
      hoursPerWeek: hoursPerWeek.trim() || '24 hrs / wk',
      studentFriendly: shiftType === 'Flexible Student' || shiftType === 'Night Shift',
      payDisplay: `₹${numericPay.toLocaleString('en-IN')} / mo`,
      payMinMonthly: numericPay,
      payMaxMonthly: numericPay,
      environment,
      requiredCredential,
      summary:
        summary.trim() ||
        `${
          workplaceType === 'household' ? 'Residential household' : 'Local workplace'
        } hiring for ${jobTitle.trim()} at ${pickedLocationText.trim()}.`,
      dailyDuties: [
        summary.trim() || `Perform scheduled ${jobTitle.trim()} responsibilities reliably.`,
        'Coordinate shift timings and daily updates directly with the employer/household.',
      ],
      requirements: [
        'Punctual and trustworthy with valid photo ID',
        environment === 'driving' ? 'Valid driving license required' : 'Student ID or 10th/12th pass welcome',
      ],
      documentsNeeded: ['Government Photo ID', 'Current Address / Student ID'],
      growthNextRole:
        tierId === 'tier-1'
          ? 'Shift Supervisor'
          : tierId === 'tier-2'
            ? 'Fleet / Floor Coordinator'
            : 'Operations Manager',
      growthTargetTier: tierId === 'tier-1' || tierId === 'tier-2' ? 'tier-3' : 'tier-4',
      postedLabel: 'Just posted',
      isUserPosted: true,
    };

    onAddJob(newJob);
    setSelectedPinJob(newJob);
    setCameraFocus({ center: pickedCoordinates, zoom: 15, key: Date.now() });

    setEmployerName('');
    setJobTitle('');
    setSummary('');
    setSearchInput('');
    setPickedLocationText('');
    setPickedCoordinates(null);
    setPickedPlaceId(undefined);
    setFormError('');
  }

  const mapReadyError =
    !hasApiKey ||
    apiStatus === APILoadingStatus.FAILED ||
    apiStatus === APILoadingStatus.AUTH_FAILURE;

  return (
    <div className="space-y-8">
      {/* Header Banner */}
      <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2">
          <p className="text-xs font-medium text-blue-700">
            Google Maps Location Pinning · Companies &amp; Small Houses
          </p>
          <h1 className="headline-balance text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
            Pin where workers are needed—from small homes to full offices
          </h1>
          <p className="text-sm sm:text-base text-slate-600 max-w-3xl leading-relaxed">
            Whether a household needs a gate watchman, driver, or helper—or a company needs
            warehouse workers and managers—search your street or click directly on Google Maps to
            drop a live pin.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0 text-xs text-slate-600 tabular-nums-mono">
          <MapPin className="w-4 h-4 text-blue-600 shrink-0" aria-hidden="true" />
          <span>{pinnedJobs.length} pinned locations on map</span>
        </div>
      </section>

      {/* Main Split: Left Form + Right Interactive Google Map */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left: Add Company or Small House Location Form */}
        <section
          aria-label="Post a workplace or household location"
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5"
        >
          <div className="pb-4 border-b border-slate-100">
            <h2 className="text-lg font-bold text-slate-900">Add Workplace or House Location</h2>
            <p className="text-xs text-slate-500 mt-1">
              Step 1: Search an address or click on the map. Step 2: Fill in the job role needed.
            </p>
          </div>

          <form onSubmit={handlePublishLocation} className="space-y-4">
            {/* Workplace Type Segmented Selector */}
            <div className="space-y-1.5">
              <span className="block text-xs font-medium text-slate-700">Who is hiring?</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setWorkplaceType('household')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                    workplaceType === 'household'
                      ? 'bg-emerald-50 border-emerald-500 text-emerald-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Home className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Small House / Home</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWorkplaceType('company')}
                  className={`flex items-center justify-center gap-2 py-2.5 px-3 text-xs font-semibold rounded-lg border transition-colors ${
                    workplaceType === 'company'
                      ? 'bg-blue-50 border-blue-600 text-blue-900'
                      : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Building2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>Company / Shop</span>
                </button>
              </div>
            </div>

            {/* Google Places Autocomplete Search */}
            <div className="space-y-1.5 relative">
              <div className="flex items-center justify-between gap-2">
                <label
                  htmlFor="place-search-input"
                  className="block text-xs font-medium text-slate-700"
                >
                  Search Location on Google Maps
                </label>
                <button
                  type="button"
                  onClick={handleUseCurrentLocation}
                  className="inline-flex items-center gap-1 text-xs font-medium text-blue-600 hover:text-blue-700"
                >
                  <Crosshair className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Use My GPS</span>
                </button>
              </div>

              <div className="relative">
                <Search
                  className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                  aria-hidden="true"
                />
                <input
                  id="place-search-input"
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Type street, colony, society, or shop address..."
                  disabled={mapReadyError}
                  className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50 focus:bg-white focus:outline-none focus:border-blue-600"
                />
              </div>

              {isSearchingPlaces && (
                <p className="text-xs text-slate-500">Searching Google Places...</p>
              )}

              {autocompleteError && (
                <div
                  role="alert"
                  className="text-xs text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2 flex items-center justify-between gap-2"
                >
                  <span>Unable to fetch address suggestions.</span>
                  <button
                    type="button"
                    onClick={retryAutocomplete}
                    className="underline font-semibold shrink-0"
                  >
                    Retry
                  </button>
                </div>
              )}

              {geoError && <p className="text-xs text-amber-700">{geoError}</p>}

              {suggestions.length > 0 && (
                <ul className="border border-slate-200 rounded-lg bg-white divide-y divide-slate-100 max-h-48 overflow-y-auto shadow-sm">
                  {suggestions.map((suggestion) => {
                    const pred = suggestion.placePrediction;
                    if (!pred) return null;
                    return (
                      <li key={pred.placeId || pred.text.text}>
                        <button
                          type="button"
                          onClick={() => void handleSelectPlacePrediction(suggestion)}
                          className="w-full text-left px-3 py-2 text-xs text-slate-800 hover:bg-blue-50 transition-colors flex items-start gap-2"
                        >
                          <MapPin className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
                          <span>{pred.text.text}</span>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>

            {/* Address / Pin Confirmation Box */}
            <div>
              <label
                htmlFor="picked-address-label"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Address / House Landmark Label
              </label>
              <input
                id="picked-address-label"
                type="text"
                value={pickedLocationText}
                onChange={(e) => setPickedLocationText(e.target.value)}
                placeholder="Select above or click on map, then refine gate/house number..."
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
              {pickedCoordinates ? (
                <p className="mt-1 text-xs text-emerald-700 tabular-nums-mono">
                  Pin locked at {pickedCoordinates.lat.toFixed(5)},{' '}
                  {pickedCoordinates.lng.toFixed(5)}
                </p>
              ) : (
                <p className="mt-1 text-xs text-slate-500">
                  Tip: Click anywhere on the map to drop a pin at your exact gate or house.
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="employer-name-input"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  {workplaceType === 'household' ? 'House / Family Name' : 'Company / Shop Name'}
                </label>
                <input
                  id="employer-name-input"
                  type="text"
                  value={employerName}
                  onChange={(e) => setEmployerName(e.target.value)}
                  placeholder={
                    workplaceType === 'household'
                      ? 'e.g. Joshi Bungalow / Society'
                      : 'e.g. Metro Hardware Store'
                  }
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label
                  htmlFor="job-role-input"
                  className="block text-xs font-medium text-slate-700 mb-1"
                >
                  Worker / Role Needed
                </label>
                <input
                  id="job-role-input"
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  placeholder="e.g. Watchman, Driver, Helper"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="post-tier" className="block text-xs font-medium text-slate-700 mb-1">
                  Career Tier
                </label>
                <select
                  id="post-tier"
                  value={tierId}
                  onChange={(e) => setTierId(e.target.value as TierId)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                >
                  {CAREER_TIERS.map((tier) => (
                    <option key={tier.id} value={tier.id}>
                      {tier.tierNumber}. {tier.shortLabel}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="post-shift" className="block text-xs font-medium text-slate-700 mb-1">
                  Shift Schedule
                </label>
                <select
                  id="post-shift"
                  value={shiftType}
                  onChange={(e) => setShiftType(e.target.value as ShiftType)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-white focus:outline-none focus:border-blue-600"
                >
                  <option value="Flexible Student">Flexible Student</option>
                  <option value="Day Shift">Day Shift</option>
                  <option value="Night Shift">Night Shift</option>
                  <option value="Full-Time">Full-Time</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="post-pay" className="block text-xs font-medium text-slate-700 mb-1">
                  Monthly Pay (₹)
                </label>
                <input
                  id="post-pay"
                  type="number"
                  min={3000}
                  step={500}
                  value={payMonthly}
                  onChange={(e) => setPayMonthly(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg tabular-nums-mono focus:outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label htmlFor="post-hours" className="block text-xs font-medium text-slate-700 mb-1">
                  Weekly Hours
                </label>
                <input
                  id="post-hours"
                  type="text"
                  value={hoursPerWeek}
                  onChange={(e) => setHoursPerWeek(e.target.value)}
                  placeholder="e.g. 20 hrs / wk"
                  className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
                />
              </div>
            </div>

            <div>
              <label htmlFor="post-summary" className="block text-xs font-medium text-slate-700 mb-1">
                Work Details (Optional)
              </label>
              <textarea
                id="post-summary"
                rows={2}
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Describe gate hours, vehicle type, or household/company tasks..."
                className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600"
              />
            </div>

            {formError && (
              <p
                role="alert"
                className="text-xs font-medium text-red-700 bg-red-50 border border-red-200 rounded-lg px-3 py-2"
              >
                {formError}
              </p>
            )}

            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors"
            >
              <PlusCircle className="w-4 h-4" aria-hidden="true" />
              <span>Pin Location &amp; Post Job</span>
            </button>
          </form>
        </section>

        {/* Right: Interactive Google Map + Pinned Locations List */}
        <section className="lg:col-span-7 space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {/* Map Header Toolbar */}
            <div className="px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-4 text-xs text-slate-600">
                <span className="font-semibold text-slate-900">Live Hiring Map</span>
                <span>Green Pin: Small House</span>
                <span>Blue Pin: Company</span>
                <span>Amber Pin: Draft Pin</span>
              </div>

              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-lg">
                {(['all', 'household', 'company'] as const).map((filterVal) => (
                  <button
                    key={filterVal}
                    type="button"
                    onClick={() => setPinTypeFilter(filterVal)}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                      pinTypeFilter === filterVal
                        ? 'bg-white text-slate-900 shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {filterVal === 'all'
                      ? 'All Pins'
                      : filterVal === 'household'
                        ? 'Small Houses'
                        : 'Companies'}
                  </button>
                ))}
              </div>
            </div>

            {/* Explicit Height Map Container (CF2) */}
            <div className="w-full h-[460px] lg:h-[520px] bg-slate-100 relative">
              {mapReadyError ? (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-2">
                  <MapPin className="w-8 h-8 text-slate-400" aria-hidden="true" />
                  <p className="text-sm font-semibold text-slate-800">
                    Google Maps could not be initialized
                  </p>
                  <p className="text-xs text-slate-500 max-w-md">
                    Verify your Google Maps API key is active in environment settings, then reload
                    the page.
                  </p>
                </div>
              ) : (
                <GoogleMap
                  defaultCenter={DEFAULT_VIEWPORT_CENTER}
                  defaultZoom={DEFAULT_VIEWPORT_ZOOM}
                  mapId="DEMO_MAP_ID"
                  gestureHandling="greedy"
                  onClick={handleMapClick}
                  internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
                  className="w-full h-full"
                >
                  <MapCameraController focusTarget={cameraFocus} />

                  {/* Draft Pin while employer/house is choosing location */}
                  {pickedCoordinates && (
                    <AdvancedMarker
                      position={pickedCoordinates}
                      title="New Hiring Location Pin"
                    >
                      <Pin
                        background="#d97706"
                        borderColor="#92400e"
                        glyphColor="#ffffff"
                        scale={1.2}
                      />
                    </AdvancedMarker>
                  )}

                  {/* Published Company & Small House Job Pins */}
                  {pinnedJobs.map((job) => (
                    <JobPinMarker
                      key={job.id}
                      job={job}
                      isSelected={selectedPinJob?.id === job.id}
                      onSelect={(selected) => setSelectedPinJob(selected)}
                      onOpenJob={onSelectJob}
                      onCloseInfo={() => setSelectedPinJob(null)}
                    />
                  ))}
                </GoogleMap>
              )}
            </div>
          </div>

          {/* Pinned Workplaces Directory */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-slate-900">
                Pinned Company &amp; Household Locations ({pinnedJobs.length})
              </h3>
              <span className="text-xs text-slate-500">Click any item to focus map</span>
            </div>

            {pinnedJobs.length === 0 ? (
              <p className="text-sm text-slate-500 py-4 text-center">
                No locations pinned yet. Search an address or click on the Google Map on the left
                to publish the first company or small house opening.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {pinnedJobs.map((job) => (
                  <div
                    key={job.id}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs text-slate-500">
                        {job.workplaceType === 'household' ? 'Small House' : 'Company'} ·{' '}
                        {job.shiftType} · {job.payDisplay}
                      </p>
                      <button
                        type="button"
                        onClick={() => {
                          if (job.coordinates) {
                            setCameraFocus({
                              center: job.coordinates,
                              zoom: 16,
                              key: Date.now(),
                            });
                            setSelectedPinJob(job);
                          }
                        }}
                        className="mt-0.5 text-sm font-semibold text-slate-900 hover:text-blue-600 text-left truncate block max-w-full"
                      >
                        {job.title} — {job.employer}
                      </button>
                      <p className="text-xs text-slate-600 truncate">{job.location}</p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          if (job.coordinates) {
                            setCameraFocus({
                              center: job.coordinates,
                              zoom: 16,
                              key: Date.now(),
                            });
                            setSelectedPinJob(job);
                          }
                        }}
                        className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md"
                      >
                        <Navigation className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Focus</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onSelectJob(job)}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-md"
                      >
                        Apply
                      </button>
                      {job.isUserPosted && (
                        <button
                          type="button"
                          onClick={() => {
                            if (selectedPinJob?.id === job.id) {
                              setSelectedPinJob(null);
                            }
                            onDeleteCustomJob(job.id);
                          }}
                          aria-label={`Remove ${job.title}`}
                          className="p-1.5 text-slate-400 hover:text-red-600 rounded-md"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
