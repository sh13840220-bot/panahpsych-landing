import type { StoredAssessmentDetails } from '../assessments/analysisEngine';

interface SaveAssessmentResultParams {
  testType: string;
  result: string;
  details?: StoredAssessmentDetails | null;
}

export async function saveAssessmentResult({
  testType,
  result,
  details,
}: SaveAssessmentResultParams) {
  const { supabase, isSupabaseConfigured } = await import('./supabase');

  if (!isSupabaseConfigured) {
    console.log('Supabase is not configured. Result not saved remotely.');
    return {
      success: false,
      reason: 'not_configured',
    };
  }

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      console.log('User is not logged in. Result not saved.');
      return {
        success: false,
        reason: 'not_logged_in',
      };
    }

    const basePayload = {
      user_id: user.id,
      test_type: testType,
      result,
      completed_at: new Date().toISOString(),
    };

    const insertPayload = details ? { ...basePayload, details } : basePayload;
    const { error } = await supabase.from('assessment_results').insert(insertPayload);

    if (error && details) {
      // Graceful fallback if the optional `details` column is unavailable
      const retry = await supabase.from('assessment_results').insert(basePayload);
      if (!retry.error) {
        return { success: true };
      }
      console.error('Error saving assessment result:', retry.error);
      return { success: false, error: retry.error };
    }

    if (error) {
      console.error('Error saving assessment result:', error);
      return {
        success: false,
        error,
      };
    }

    return {
      success: true,
    };
  } catch (err) {
    console.error('Unexpected error saving assessment result:', err);
    return {
      success: false,
      error: err,
    };
  }
}
