package com.example.loginbackend.dto;

public class HomeResponse {

    private String message;

    public HomeResponse() {
    }

    public HomeResponse(String message) {
        this.message = message;
    }

    public String getMessage() {
        return message;
    }

    public void setMessage(String message) {
        this.message = message;
    }
}
