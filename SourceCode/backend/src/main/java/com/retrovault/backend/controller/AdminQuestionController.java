package com.retrovault.backend.controller;

import com.retrovault.backend.dto.AnswerQuestionRequest;
import com.retrovault.backend.dto.ProductQuestionResponse;
import com.retrovault.backend.security.FirebaseTokenService;
import com.retrovault.backend.service.ProductQuestionService;

import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@CrossOrigin(origins = "http://localhost:5173")
@RequestMapping("/api/admin/questions")
public class AdminQuestionController {

    private final ProductQuestionService questionService;
    private final FirebaseTokenService firebaseTokenService;

    public AdminQuestionController(
            ProductQuestionService questionService,
            FirebaseTokenService firebaseTokenService) {

        this.questionService = questionService;
        this.firebaseTokenService = firebaseTokenService;
    }

    // Cevaplanmamis sorulari getir
    @GetMapping("/unanswered")
    public List<ProductQuestionResponse> getUnansweredQuestions(
            @RequestHeader(
                    value = "Authorization",
                    required = false) String authorization) {

        String firebaseUid = verifyUser(authorization);

        return questionService
                .getUnansweredQuestionsForAdmin(firebaseUid);
    }

    // ADMIN bir soruyu cevaplar
    @PutMapping("/{questionId}/answer")
    public ProductQuestionResponse answerQuestion(
            @PathVariable Long questionId,
            @RequestBody AnswerQuestionRequest request,
            @RequestHeader(
                    value = "Authorization",
                    required = false) String authorization) {

        String firebaseUid = verifyUser(authorization);

        return questionService.answerQuestion(
                questionId,
                request.getAnswer(),
                firebaseUid);
    }

    // Firebase token kontrolu
    private String verifyUser(String authorization) {
        return firebaseTokenService.requireUid(authorization);
    }
}