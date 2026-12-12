'use client';

import React from 'react';
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';
import { CV_PROFILE, CVVariant } from '@/data/cv-data';
import { PROJECTS, SKILL_CATEGORIES, EDUCATION_TIMELINE } from '@/data/portfolio-data';

interface CVDesignProps {
  locale: 'fr' | 'en';
  variant: CVVariant;
  accentColor: string;
}

export function CVDesignDocument({ locale, variant, accentColor }: CVDesignProps) {
  const styles = StyleSheet.create({
    page: {
      flexDirection: 'row',
      backgroundColor: '#FFFFFF',
      fontFamily: 'Helvetica',
      fontSize: 9.5,
      color: '#1E293B',
    },
    sidebar: {
      width: '32%',
      backgroundColor: '#0F172A',
      color: '#F8FAFC',
      padding: 20,
      justifyContent: 'space-between',
    },
    main: {
      width: '68%',
      padding: 24,
    },
    monogram: {
      width: 44,
      height: 44,
      borderRadius: 6,
      backgroundColor: accentColor,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 14,
    },
    monogramText: {
      color: '#FFFFFF',
      fontSize: 16,
      fontWeight: 'bold',
    },
    sidebarSection: {
      marginBottom: 16,
    },
    sidebarTitle: {
      fontSize: 9,
      fontWeight: 'bold',
      textTransform: 'uppercase',
      letterSpacing: 1,
      color: accentColor,
      borderBottomWidth: 1,
      borderBottomColor: '#334155',
      paddingBottom: 4,
      marginBottom: 8,
    },
    sidebarText: {
      fontSize: 8.5,
      color: '#CBD5E1',
      marginBottom: 4,
      lineHeight: 1.35,
    },
    skillGroupTitle: {
      fontSize: 8.5,
      fontWeight: 'bold',
      color: '#FFFFFF',
      marginTop: 6,
      marginBottom: 3,
    },
    headerName: {
      fontSize: 22,
      fontWeight: 'bold',
      color: '#0F172A',
      marginBottom: 4,
    },
    headerTitle: {
      fontSize: 11,
      fontWeight: 'bold',
      color: accentColor,
      marginBottom: 10,
    },
    summary: {
      fontSize: 9,
      lineHeight: 1.45,
      color: '#475569',
      marginBottom: 16,
      paddingBottom: 12,
      borderBottomWidth: 1,
      borderBottomColor: '#E2E8F0',
    },
    sectionTitle: {
      fontSize: 11,
      fontWeight: 'bold',
      textTransform: 'uppercase',
      letterSpacing: 0.8,
      color: '#0F172A',
      borderLeftWidth: 3,
      borderLeftColor: accentColor,
      paddingLeft: 8,
      marginBottom: 10,
      marginTop: 6,
    },
    block: {
      marginBottom: 10,
    },
    blockHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 2,
    },
    blockTitle: {
      fontSize: 10,
      fontWeight: 'bold',
      color: '#0F172A',
    },
    blockPeriod: {
      fontSize: 8,
      color: accentColor,
      fontWeight: 'bold',
    },
    blockSubtitle: {
      fontSize: 8.5,
      color: '#64748B',
      marginBottom: 3,
    },
    blockDesc: {
      fontSize: 8.8,
      lineHeight: 1.4,
      color: '#334155',
    },
    stackLine: {
      fontSize: 8,
      color: '#475569',
      marginTop: 3,
    },
  });

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        {/* COLONNE LATÉRALE (32 %) */}
        <View style={styles.sidebar}>
          <View>
            <View style={styles.monogram}>
              <Text style={styles.monogramText}>AS</Text>
            </View>

            <View style={styles.sidebarSection}>
              <Text style={styles.sidebarTitle}>Contact</Text>
              <Text style={styles.sidebarText}>{CV_PROFILE.location}</Text>
              <Text style={styles.sidebarText}>{CV_PROFILE.email}</Text>
              <Text style={styles.sidebarText}>{CV_PROFILE.phone}</Text>
              <Text style={styles.sidebarText}>{CV_PROFILE.github}</Text>
              <Text style={styles.sidebarText}>{CV_PROFILE.linkedin}</Text>
            </View>

            <View style={styles.sidebarSection}>
              <Text style={styles.sidebarTitle}>
                {locale === 'fr' ? 'Compétences' : 'Skills'}
              </Text>
              {SKILL_CATEGORIES.map((cat) => (
                <View key={cat.id}>
                  <Text style={styles.skillGroupTitle}>{cat[locale]}</Text>
                  <Text style={styles.sidebarText}>{cat.skills.join(' • ')}</Text>
                </View>
              ))}
            </View>

            <View style={styles.sidebarSection}>
              <Text style={styles.sidebarTitle}>
                {locale === 'fr' ? 'Langues' : 'Languages'}
              </Text>
              {CV_PROFILE.languages[locale].map((lang, i) => (
                <Text key={i} style={styles.sidebarText}>
                  • {lang}
                </Text>
              ))}
            </View>
          </View>

          <View>
            <Text style={styles.sidebarTitle}>Certifications</Text>
            {CV_PROFILE.certifications[locale].map((cert, i) => (
              <Text key={i} style={styles.sidebarText}>
                • {cert}
              </Text>
            ))}
          </View>
        </View>

        {/* COLONNE PRINCIPALE (68 %) */}
        <View style={styles.main}>
          <Text style={styles.headerName}>{CV_PROFILE.name}</Text>
          <Text style={styles.headerTitle}>{CV_PROFILE.titles[variant][locale]}</Text>
          <Text style={styles.summary}>{CV_PROFILE.summaries[variant][locale]}</Text>

          {/* PARCOURS ACADÉMIQUE */}
          <Text style={styles.sectionTitle}>
            {locale === 'fr' ? 'Formation Académique' : 'Academic Background'}
          </Text>
          {EDUCATION_TIMELINE.map((edu) => (
            <View key={edu.id} style={styles.block} wrap={false}>
              <View style={styles.blockHeader}>
                <Text style={styles.blockTitle}>{edu[locale].degree}</Text>
                <Text style={styles.blockPeriod}>{edu.period}</Text>
              </View>
              <Text style={styles.blockSubtitle}>{edu.institution}</Text>
              <Text style={styles.blockDesc}>{edu[locale].description}</Text>
            </View>
          ))}

          {/* PROJETS RÉALISÉS */}
          <Text style={styles.sectionTitle}>
            {locale === 'fr' ? 'Projets Informatiques Majeurs' : 'Key Software Projects'}
          </Text>
          {PROJECTS.map((proj) => (
            <View key={proj.slug} style={styles.block} wrap={false}>
              <View style={styles.blockHeader}>
                <Text style={styles.blockTitle}>{proj[locale].title}</Text>
                <Text style={styles.blockPeriod}>{proj.year}</Text>
              </View>
              <Text style={styles.blockSubtitle}>{proj[locale].subtitle}</Text>
              <Text style={styles.blockDesc}>{proj[locale].description}</Text>
              <Text style={styles.stackLine}>
                Technologies : {proj.stack.join(', ')}
              </Text>
            </View>
          ))}
        </View>
      </Page>
    </Document>
  );
}
