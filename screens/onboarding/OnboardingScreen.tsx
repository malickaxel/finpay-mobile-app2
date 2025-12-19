"use client"

import { useState, useRef } from "react"
import { View, Text, StyleSheet, SafeAreaView, StatusBar, TouchableOpacity, ScrollView, Dimensions, Image } from "react-native"

const { width } = Dimensions.get("window")

interface OnboardingScreenProps {
  onComplete: () => void
}

const slides = [
  {
    id: 1,
    title: "Rencontrez Fyn",
    description:
      "Votre nouvelle façon de gérer votre argent commence ici. Fyn est l'agent intelligent qui comprend vos besoins, automatise vos finances, et vous accompagne vers vos objectifs. Vous êtes écouté.",
    image: require("../../assets/slide1.png"),
  },
  {
    id: 2,
    title: "Gérez votre argent en toute simplicité",
    description:
      "Fyn combine intelligence artificielle et services financiers pour vous offrir une expérience fluide et personnalisée. Gérez vos finances sans effort.",
    image: require("../../assets/slide2.png"),
  },
]

export default function OnboardingScreen({ onComplete }: OnboardingScreenProps) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const scrollViewRef = useRef<ScrollView>(null)

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      const nextIndex = currentIndex + 1
      setCurrentIndex(nextIndex)
      scrollViewRef.current?.scrollTo({ x: width * nextIndex, animated: true })
    } else {
      onComplete()
    }
  }

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />

      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={false}
        style={styles.scrollView}
      >
        {slides.map((slide, index) => (
          <View key={slide.id} style={styles.slide}>
            <View style={styles.imageContainer}>
              <Image
                source={slide.image}
                style={styles.slideImage}
                resizeMode="contain"
              />
            </View>

            <View style={styles.content}>
              <Text style={styles.title}>{slide.title}</Text>
              <Text style={styles.description}>{slide.description}</Text>

              <View style={styles.pagination}>
                {slides.map((_, idx) => (
                  <View key={idx} style={[styles.paginationDot, idx === index && styles.paginationDotActive]} />
                ))}
              </View>

              <TouchableOpacity style={styles.button} onPress={handleNext}>
                <Text style={styles.buttonText}>
                  {index === slides.length - 1 ? "Commencer" : "Suivant"}
                </Text>
                <Text style={styles.buttonIcon}>→</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
  },
  scrollView: {
    flex: 1,
  },
  slide: {
    width: width,
    flex: 1,
  },
  imageContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingTop: 40,
    paddingHorizontal: 24,
  },
  slideImage: {
    width: width * 0.85,
    height: width * 0.85,
    maxHeight: 400,
  },
  content: {
    flex: 1,
    padding: 32,
    justifyContent: "space-between",
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#1E1E2D",
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: "#6E6E73",
    lineHeight: 24,
    flex: 1,
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 8,
    marginVertical: 24,
  },
  paginationDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: "#E5E5EA",
  },
  paginationDotActive: {
    backgroundColor: "#1E1E2D",
    width: 24,
  },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#1E1E2D",
    paddingHorizontal: 32,
    paddingVertical: 16,
    borderRadius: 28,
    alignSelf: "flex-end",
    minWidth: 120,
  },
  buttonText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#FFFFFF",
  },
  buttonIcon: {
    fontSize: 20,
    color: "#FFFFFF",
  },
})
