import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Modal,
  ActivityIndicator,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, Circle, Region } from 'react-native-maps';
import * as Location from 'expo-location';

interface Props {
  visible?: boolean;
  onClose?: () => void;
  onSelect: (location: { latitude: number; longitude: number; placeName: string }) => void;
  initialLocation?: { latitude: number; longitude: number };
  initialPlaceName?: string;
  inline?: boolean;
}

const FIXED_RADIUS = 200; // 200 mètres fixe

export default function LocationPicker({
  visible = true,
  onClose,
  onSelect,
  initialLocation,
  initialPlaceName = '',
  inline = false,
}: Props) {
  const [region, setRegion] = useState<Region>({
    latitude: initialLocation?.latitude || 14.6937, // Dakar par défaut
    longitude: initialLocation?.longitude || -17.4441,
    latitudeDelta: 0.01,
    longitudeDelta: 0.01,
  });

  const [selectedLocation, setSelectedLocation] = useState<{
    latitude: number;
    longitude: number;
  } | null>(initialLocation || null);

  const [placeName, setPlaceName] = useState(initialPlaceName);
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  useEffect(() => {
    if (visible || inline) {
      // Always get current location when modal opens or mounted inline without initial location
      if (!initialLocation) {
        getCurrentLocation();
      }
    }
  }, [visible, inline]);

  // Sync internal placeName with prop when it updates
  useEffect(() => {
    setPlaceName(initialPlaceName);
  }, [initialPlaceName]);

  const getCurrentLocation = async () => {
    setIsLoadingLocation(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert(
          'Permission refusée',
          'Nous avons besoin de votre permission pour accéder à votre position.'
        );
        setIsLoadingLocation(false);
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const newLocation = {
        latitude: location.coords.latitude,
        longitude: location.coords.longitude,
      };

      setSelectedLocation(newLocation);
      setRegion({
        ...newLocation,
        latitudeDelta: 0.01,
        longitudeDelta: 0.01,
      });
    } catch (error) {
      console.error('Error getting location:', error);
    } finally {
      setIsLoadingLocation(false);
    }
  };

  const handleMapPress = (event: any) => {
    const coordinate = event.nativeEvent.coordinate;
    setSelectedLocation(coordinate);
  };

  const handleConfirm = () => {
    if (selectedLocation && placeName.trim()) {
      onSelect({
        ...selectedLocation,
        placeName: placeName.trim(),
      });
      if (onClose) onClose();
    } else {
      Alert.alert(
        'Information manquante',
        'Veuillez sélectionner un lieu sur la carte et entrer un nom.'
      );
    }
  };

  const renderContent = () => (
    <View style={[styles.container, inline && styles.inlineContainer]}>
      {/* Header - Only show if not inline */}
      {!inline && (
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <Ionicons name="close" size={28} color="#1E1E2D" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Sélectionner un lieu</Text>
          <TouchableOpacity onPress={handleConfirm} disabled={!selectedLocation || !placeName.trim()}>
            <Text
              style={[
                styles.confirmButton,
                (!selectedLocation || !placeName.trim()) && styles.confirmButtonDisabled,
              ]}
            >
              OK
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Place Name Input - Only show if not inline */}
      {!inline && (
        <View style={[styles.inputContainer, inline && styles.inlineInputContainer]}>
          <Ionicons name="location" size={20} color="#6B7280" />
          <TextInput
            style={styles.input}
            placeholder="Nom du lieu (ex: Mon bureau, Salle de sport)"
            value={placeName}
            onChangeText={(text) => {
              setPlaceName(text);
              if (inline && selectedLocation) {
                onSelect({ ...selectedLocation, placeName: text });
              }
            }}
          />
        </View>
      )}

      {/* Info Banner */}
      <View style={[styles.infoBanner, inline && styles.inlineInfoBanner]}>
        <Ionicons name="information-circle-outline" size={20} color="#FF6B35" />
        <Text style={styles.infoBannerText}>
          Touchez la carte pour sélectionner votre lieu. Rayon: {FIXED_RADIUS}m
        </Text>
      </View>

      {/* Map */}
      <View style={[styles.mapContainer, inline && styles.inlineMapContainer]}>
        {isLoadingLocation && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color="#FF6B35" />
            <Text style={styles.loadingText}>Localisation en cours...</Text>
          </View>
        )}

        <MapView
          style={styles.map}
          region={region}
          onRegionChangeComplete={setRegion}
          onPress={(e) => {
            handleMapPress(e);
            if (inline) {
              onSelect({ ...e.nativeEvent.coordinate, placeName });
            }
          }}
          showsUserLocation
          showsMyLocationButton
        >
          {selectedLocation && (
            <>
              <Marker
                coordinate={selectedLocation}
                title={placeName || 'Lieu sélectionné'}
                description={`Rayon de détection: ${FIXED_RADIUS}m`}
              >
                <View style={styles.markerContainer}>
                  <View style={styles.markerPin}>
                    <Ionicons name="location" size={30} color="#FF6B35" />
                  </View>
                </View>
              </Marker>
              <Circle
                center={selectedLocation}
                radius={FIXED_RADIUS}
                strokeColor="rgba(255, 107, 53, 0.5)"
                fillColor="rgba(255, 107, 53, 0.15)"
                strokeWidth={2}
              />
            </>
          )}
        </MapView>
      </View>

      {/* Current Location Button */}
      <TouchableOpacity
        style={[styles.currentLocationButton, inline && styles.inlineCurrentLocationButton]}
        onPress={async () => {
          await getCurrentLocation();
          if (inline && selectedLocation) {
            onSelect({ ...selectedLocation, placeName });
          }
        }}
        disabled={isLoadingLocation}
      >
        <Ionicons
          name="navigate-circle"
          size={24}
          color={isLoadingLocation ? '#9CA3AF' : '#FF6B35'}
        />
        <Text style={styles.currentLocationButtonText}>
          {isLoadingLocation ? 'Localisation...' : 'Ma position actuelle'}
        </Text>
      </TouchableOpacity>
    </View>
  );

  if (inline) {
    return renderContent();
  }

  return (
    <Modal visible={visible} animationType="slide" presentationStyle="pageSheet">
      {renderContent()}
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F9FAFB',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#1E1E2D',
  },
  confirmButton: {
    fontSize: 17,
    fontWeight: '600',
    color: '#FF6B35',
  },
  confirmButtonDisabled: {
    color: '#D1D5DB',
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    marginHorizontal: 20,
    marginTop: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
    gap: 12,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#1E1E2D',
  },
  infoBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFF4F0',
    padding: 12,
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 8,
    gap: 8,
  },
  infoBannerText: {
    flex: 1,
    fontSize: 13,
    color: '#FF6B35',
    lineHeight: 18,
  },
  mapContainer: {
    flex: 1,
    marginHorizontal: 20,
    marginBottom: 16,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#E5E7EB',
  },
  map: {
    flex: 1,
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#6B7280',
  },
  markerContainer: {
    alignItems: 'center',
  },
  markerPin: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  currentLocationButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 14,
    borderRadius: 12,
    gap: 8,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  currentLocationButtonText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#1E1E2D',
  },
  locationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 14,
    borderRadius: 12,
    gap: 12,
    borderWidth: 1,
    borderColor: '#E5E7EB',
  },
  locationInfoText: {
    flex: 1,
  },
  locationInfoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6B7280',
    marginBottom: 2,
  },
  locationInfoValue: {
    fontSize: 13,
    color: '#1E1E2D',
    fontFamily: 'monospace',
  },
  inlineContainer: {
    backgroundColor: 'transparent',
  },
  inlineInputContainer: {
    marginHorizontal: 0,
    marginTop: 0,
  },
  inlineInfoBanner: {
    marginHorizontal: 0,
  },
  inlineMapContainer: {
    marginHorizontal: 0,
    height: 300,
    flex: 0,
  },
  inlineCurrentLocationButton: {
    marginHorizontal: 0,
    marginBottom: 20,
  },
});
