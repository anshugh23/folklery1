import {
  APIProvider,
  AdvancedMarker,
  Map as GoogleMap,
  InfoWindow,
  MapCameraChangedEvent,
  MapCameraProps,
  Pin,
  useAdvancedMarkerRef,
  useMapsLibrary,
} from '@vis.gl/react-google-maps';
import {
  Clock,
  Compass,
  ExternalLink,
  MapPin,
  Navigation,
  Phone,
  RotateCcw,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  BengalAlponaCornerCrest,
  BengalAlponaDivider,
} from './BengalAlponaMotif';
import { ScrollReveal } from './ScrollReveal';

const STORE_LOCATION_INFO = {
  title: 'Folkery Rajbari Flagship Store — Shyambazar',
  street: 'Bidhan Sarani, Near Shyambazar Five-Point Crossing',
  locality: 'Shyambazar, Kolkata, West Bengal',
  pincode: '700004',
  hours: 'Tuesday – Sunday · 11:00 AM – 8:30 PM',
  phone: '+91 33 2555 7408',
  landmark: 'Shyambazar Five-Point Crossing, North Kolkata',
  searchQuery: 'Shyambazar, Kolkata, West Bengal 700004, India',
};

interface ResolvedStorePlace {
  id: string;
  displayName: string;
  formattedAddress: string;
  location: google.maps.LatLngLiteral;
}

function dispatchDemoQuotaWarningIfNeeded(err: unknown) {
  const msg = err instanceof Error ? err.message : String(err);
  const status =
    typeof err === 'object' && err !== null && 'status' in err
      ? String((err as { status?: unknown }).status)
      : '';
  if (
    msg.includes('429') ||
    msg.includes('RESOURCE_EXHAUSTED') ||
    msg.includes('OVER_QUERY_LIMIT') ||
    status === 'RESOURCE_EXHAUSTED' ||
    status === 'OVER_QUERY_LIMIT' ||
    status === '429'
  ) {
    window.dispatchEvent(new CustomEvent('gmp-quota-exceeded'));
  }
}

function StoreMapCanvas({
  onResolved,
}: {
  onResolved: (place: ResolvedStorePlace | null) => void;
}) {
  const placesLib = useMapsLibrary('places');
  const [markerRef, marker] = useAdvancedMarkerRef();

  const [resolvedPlace, setResolvedPlace] = useState<ResolvedStorePlace | null>(
    null,
  );
  const [cameraProps, setCameraProps] = useState<MapCameraProps | null>(null);
  const [infoWindowOpen, setInfoWindowOpen] = useState(true);
  const [isSearching, setIsSearching] = useState(true);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const lastFetchedKeyRef = useRef<string | null>(null);
  const inFlightRef = useRef<Promise<void> | null>(null);
  const onResolvedRef = useRef(onResolved);

  useEffect(() => {
    onResolvedRef.current = onResolved;
  }, [onResolved]);

  const locateShyambazarStore = useCallback(
    async (forceRetry = false) => {
      if (!placesLib) return;
      const queryKey = STORE_LOCATION_INFO.searchQuery;
      if (!forceRetry && lastFetchedKeyRef.current === queryKey) return;
      if (inFlightRef.current && !forceRetry) return;

      lastFetchedKeyRef.current = queryKey;
      setIsSearching(true);
      setLookupError(null);

      const run = async () => {
        try {
          const { places } = await placesLib.Place.searchByText({
            textQuery: queryKey,
            fields: ['id', 'displayName', 'formattedAddress', 'location'],
            language: 'en',
            region: 'in',
            maxResultCount: 1,
          });

          const match = places?.[0];
          if (match?.location) {
            const lat = match.location.lat();
            const lng = match.location.lng();
            const coords = { lat, lng };
            const nextPlace: ResolvedStorePlace = {
              id: match.id || 'shyambazar-kolkata',
              displayName: STORE_LOCATION_INFO.title,
              formattedAddress:
                match.formattedAddress ||
                `${STORE_LOCATION_INFO.locality} - ${STORE_LOCATION_INFO.pincode}`,
              location: coords,
            };
            setResolvedPlace(nextPlace);
            setCameraProps({ center: coords, zoom: 16 });
            setInfoWindowOpen(true);
            onResolvedRef.current(nextPlace);
          } else {
            setLookupError(
              'Unable to pinpoint Shyambazar, Kolkata right now.',
            );
          }
        } catch (err: unknown) {
          dispatchDemoQuotaWarningIfNeeded(err);
          setLookupError(
            'Could not load the Shyambazar store map right now. Please retry.',
          );
        } finally {
          setIsSearching(false);
          inFlightRef.current = null;
        }
      };

      const promise = run();
      inFlightRef.current = promise;
      await promise;
    },
    [placesLib],
  );

  useEffect(() => {
    void locateShyambazarStore(false);
  }, [locateShyambazarStore]);

  const handleCameraChange = useCallback((ev: MapCameraChangedEvent) => {
    setCameraProps(ev.detail);
  }, []);

  const handleRecenter = () => {
    if (!resolvedPlace) return;
    setCameraProps({ center: resolvedPlace.location, zoom: 16 });
    setInfoWindowOpen(true);
  };

  if (lookupError) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center">
        <MapPin className="h-8 w-8 text-[#8C6511]" aria-hidden="true" />
        <p className="mt-3 text-sm font-semibold text-[#1A1815]">
          {lookupError}
        </p>
        <button
          type="button"
          onClick={() => void locateShyambazarStore(true)}
          className="mt-4 inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#8C6511] bg-[#FFFDF9] px-4 py-2 text-xs font-semibold text-[#8C6511] hover:bg-[#8C6511] hover:text-white"
        >
          <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Retry Google Maps</span>
        </button>
      </div>
    );
  }

  if (isSearching || !resolvedPlace || !cameraProps) {
    return (
      <div className="flex h-full flex-col items-center justify-center p-8 text-center">
        <MapPin className="h-8 w-8 text-[#8C6511]" aria-hidden="true" />
        <p className="mt-3 text-sm font-semibold text-[#1A1815]">
          Loading Shyambazar, Kolkata ({STORE_LOCATION_INFO.pincode}) on Google
          Maps...
        </p>
        <p className="mt-1 text-xs text-[#5C564B]">
          Resolving live store coordinates via Google Maps Platform
        </p>
      </div>
    );
  }

  return (
    <div className="relative h-full w-full">
      <GoogleMap
        mapId="DEMO_MAP_ID"
        {...cameraProps}
        onCameraChanged={handleCameraChange}
        gestureHandling="greedy"
        internalUsageAttributionIds={['gmp_mcp_codeassist_v1_aistudio']}
        className="h-full w-full"
      >
        <AdvancedMarker
          ref={markerRef}
          position={resolvedPlace.location}
          title={resolvedPlace.displayName}
          onClick={() => setInfoWindowOpen(true)}
        >
          <Pin
            background="#8C6511"
            borderColor="#5C4008"
            glyphColor="#FFFDF9"
            scale={1.2}
          />
        </AdvancedMarker>

        {infoWindowOpen && marker && (
          <InfoWindow
            anchor={marker}
            maxWidth={270}
            onCloseClick={() => setInfoWindowOpen(false)}
          >
            <div className="p-1 text-[#1A1815]">
              <p className="text-xs font-bold text-[#8C6511]">
                {STORE_LOCATION_INFO.title}
              </p>
              <p className="mt-1 text-[11px] leading-snug text-[#5C564B]">
                {STORE_LOCATION_INFO.street}, {resolvedPlace.formattedAddress}
              </p>
              <p className="mt-1 text-[11px] font-medium text-[#1A1815]">
                PIN: {STORE_LOCATION_INFO.pincode} · {STORE_LOCATION_INFO.hours}
              </p>
            </div>
          </InfoWindow>
        )}
      </GoogleMap>

      {/* Top-Right Re-center Control */}
      <div className="pointer-events-none absolute top-3 right-3 z-10 flex items-center gap-2">
        <button
          type="button"
          onClick={handleRecenter}
          className="pointer-events-auto inline-flex cursor-pointer items-center gap-1.5 rounded-md border border-[#DFD1B4] bg-[#FFFDF9]/95 px-3 py-1.5 text-xs font-semibold text-[#1A1815] shadow-sm transition-colors hover:border-[#8C6511] hover:text-[#8C6511]"
        >
          <Compass className="h-3.5 w-3.5 text-[#8C6511]" aria-hidden="true" />
          <span>Re-center Store</span>
        </button>
      </div>
    </div>
  );
}

export function StoreVisitSection() {
  const [isMapOpen, setIsMapOpen] = useState(false);
  const [resolvedPlace, setResolvedPlace] = useState<ResolvedStorePlace | null>(
    null,
  );

  const mapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY as
    | string
    | undefined;

  const googleMapsSearchHref = resolvedPlace
    ? `https://www.google.com/maps/search/?api=1&query=${resolvedPlace.location.lat},${resolvedPlace.location.lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        STORE_LOCATION_INFO.searchQuery,
      )}`;

  return (
    <section
      id="visit-store-section"
      className="royal-ivory-band relative border-t border-[#DFD1B4] py-16 lg:py-24"
    >
      <BengalAlponaCornerCrest className="pointer-events-none absolute top-4 left-4 hidden h-10 w-10 lg:block" />
      <BengalAlponaCornerCrest className="pointer-events-none absolute top-4 right-4 hidden h-10 w-10 rotate-90 lg:block" />

      <div className="mx-auto max-w-[1320px] px-6 lg:px-10">
        <ScrollReveal>
          <BengalAlponaDivider className="mb-10" />

          <div className="flex flex-col justify-between gap-6 border-b border-[#DFD1B4] pb-8 md:flex-row md:items-end">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold tracking-widest text-[#8C6511]">
                North Kolkata Flagship · Visit Our Store
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[#1A1815] sm:text-4xl [text-wrap:balance]">
                Visit Our Folkery Store in Shyambazar, Kolkata
              </h2>
            </div>
            <p className="max-w-md text-sm leading-relaxed text-[#5C564B]">
              Experience our handcrafted gold jewellery, antique Rajbari
              ornaments, and golden deity statues in person at our heritage
              Shyambazar showroom.
            </p>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={0.08}>
          <div className="mt-10 overflow-hidden rounded-lg border border-[#C59B27]/55 bg-[#FFFDF9] shadow-[0_18px_46px_-28px_rgba(140,101,17,0.28)]">
            <div className="grid grid-cols-1 lg:grid-cols-12">
              {/* Left: Written Location, Shyambazar Pincode & Visit Our Store Button */}
              <div className="flex flex-col justify-between p-6 sm:p-8 lg:col-span-5">
                <div>
                  <div className="inline-flex items-center gap-2 text-xs font-semibold tracking-wider text-[#8C6511]">
                    <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>Written Store Location</span>
                  </div>

                  <h3 className="mt-3 font-serif-display text-2xl font-semibold text-[#1A1815] sm:text-3xl">
                    {STORE_LOCATION_INFO.title}
                  </h3>

                  <div className="mt-5 space-y-3 rounded-md border border-[#DFD1B4] bg-[#FAF6EC] p-4 sm:p-5">
                    <div>
                      <p className="text-[11px] font-semibold tracking-wider text-[#8C6511]">
                        Store Address
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[#1A1815]">
                        {STORE_LOCATION_INFO.street}
                      </p>
                      <p className="text-sm text-[#5C564B]">
                        {STORE_LOCATION_INFO.locality}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#DFD1B4] pt-3 text-xs">
                      <div>
                        <span className="text-[#5C564B]">PIN Code: </span>
                        <span className="font-mono-num font-semibold text-[#1A1815]">
                          {STORE_LOCATION_INFO.pincode}
                        </span>
                      </div>
                      <span className="font-medium text-[#8C6511]">
                        Kolkata · West Bengal
                      </span>
                    </div>

                    <p className="border-t border-[#DFD1B4] pt-3 text-xs text-[#5C564B]">
                      {STORE_LOCATION_INFO.landmark}
                    </p>
                  </div>

                  <div className="mt-5 space-y-2.5 text-xs text-[#5C564B]">
                    <p className="flex items-center gap-2">
                      <Clock
                        className="h-3.5 w-3.5 shrink-0 text-[#8C6511]"
                        aria-hidden="true"
                      />
                      <span>{STORE_LOCATION_INFO.hours}</span>
                    </p>
                    <p className="flex items-center gap-2">
                      <Phone
                        className="h-3.5 w-3.5 shrink-0 text-[#8C6511]"
                        aria-hidden="true"
                      />
                      <span className="tabular-nums">
                        {STORE_LOCATION_INFO.phone}
                      </span>
                    </p>
                  </div>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-[#EFE7D4] pt-6">
                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => setIsMapOpen((prev) => !prev)}
                    className="inline-flex cursor-pointer items-center gap-2 rounded-md bg-[#8C6511] px-6 py-3 text-sm font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#6E4F0D] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8C6511]"
                  >
                    <Navigation className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {isMapOpen ? 'Hide Google Map' : 'Visit Our Store'}
                    </span>
                  </motion.button>

                  <a
                    href={googleMapsSearchHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#DFD1B4] bg-white px-4 py-3 text-xs font-semibold text-[#1A1815] whitespace-nowrap shrink-0 transition-colors hover:border-[#8C6511] hover:text-[#8C6511]"
                  >
                    <span>Open in Google Maps</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              </div>

              {/* Right: Invitation Preview or Live Google Map */}
              <div className="border-t border-[#DFD1B4] bg-[#F4EDE0] lg:col-span-7 lg:border-t-0 lg:border-l">
                <AnimatePresence mode="wait">
                  {isMapOpen ? (
                    <motion.div
                      key="live-google-map"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="h-[420px] w-full sm:h-[460px]"
                    >
                      {mapsApiKey ? (
                        <APIProvider
                          apiKey={mapsApiKey}
                          language="en"
                          region="IN"
                        >
                          <StoreMapCanvas onResolved={setResolvedPlace} />
                        </APIProvider>
                      ) : (
                        <div className="flex h-full flex-col items-center justify-center p-8 text-center">
                          <MapPin
                            className="h-8 w-8 text-[#8C6511]"
                            aria-hidden="true"
                          />
                          <p className="mt-3 text-sm font-semibold text-[#1A1815]">
                            Google Maps API key not configured
                          </p>
                          <p className="mt-1 max-w-sm text-xs text-[#5C564B]">
                            Configure VITE_GOOGLE_MAPS_API_KEY to preview the
                            interactive Shyambazar map here, or use Open in
                            Google Maps on the left.
                          </p>
                        </div>
                      )}
                    </motion.div>
                  ) : (
                    <motion.div
                      key="map-invitation-card"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.3 }}
                      className="relative flex h-[360px] flex-col items-center justify-center bg-[radial-gradient(circle_at_center,_rgba(197,155,39,0.14),_#F4EDE0_70%)] p-8 text-center sm:h-[440px]"
                    >
                      <div className="flex h-16 w-16 items-center justify-center rounded-full border border-[#C59B27] bg-[#FFFDF9] shadow-sm">
                        <MapPin
                          className="h-7 w-7 text-[#8C6511]"
                          aria-hidden="true"
                        />
                      </div>
                      <p className="mt-4 text-xs font-semibold tracking-widest text-[#8C6511]">
                        Shyambazar · Kolkata — {STORE_LOCATION_INFO.pincode}
                      </p>
                      <h4 className="mt-2 font-serif-display text-2xl font-semibold text-[#1A1815] sm:text-3xl">
                        View Our Kolkata Shyambazar Store in Google Maps
                      </h4>
                      <p className="mt-2 max-w-md text-xs leading-relaxed text-[#5C564B] sm:text-sm">
                        Click &ldquo;Visit Our Store&rdquo; to open the live
                        interactive Google Map pinned to Shyambazar, Kolkata (
                        {STORE_LOCATION_INFO.pincode}).
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsMapOpen(true)}
                        className="mt-6 inline-flex cursor-pointer items-center gap-2 rounded-md border border-[#8C6511] bg-[#FFFDF9] px-5 py-2.5 text-xs font-semibold text-[#8C6511] transition-colors hover:bg-[#8C6511] hover:text-white"
                      >
                        <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Show Store on Google Map</span>
                      </button>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
