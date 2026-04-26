package com.binomi.colocation.dto;

public class UpdatePrefsRequest {
    private Preferences preferences;

    public void setPreferences(Preferences preferences) {
        this.preferences = preferences;

    }

    public Preferences getPreferences() {
        return preferences;
    }
}

