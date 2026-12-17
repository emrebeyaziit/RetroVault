
package com.retrovault.backend.service;

import com.retrovault.backend.dto.ProductQuestionRequest;
import com.retrovault.backend.dto.ProductQuestionResponse;
import com.retrovault.backend.entity.AppUser;
import com.retrovault.backend.entity.Product;
import com.retrovault.backend.entity.ProductQuestion;
import com.retrovault.backend.repository.AppUserRepository;
import com.retrovault.backend.repository.ProductQuestionRepository;
import com.retrovault.backend.repository.ProductRepository;

import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class ProductQuestionService {

    private final ProductQuestionRepository questionRepository;
    private final ProductRepository productRepository;
    private final AppUserRepository userRepository;

    public ProductQuestionService(
            ProductQuestionRepository questionRepository,
            ProductRepository productRepository,
            AppUserRepository userRepository) {

        this.questionRepository = questionRepository;
        this.productRepository = productRepository;
        this.userRepository = userRepository;
    }

    // Urune ait sorular
    public List<ProductQuestionResponse> getQuestionsByProduct(
            Long productId) {

        return questionRepository
                .findByProductIdOrderByCreatedAtDesc(productId)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Cevaplanmamis sorular
    public List<ProductQuestionResponse> getUnansweredQuestions() {

        return questionRepository
                .findByAnswerIsNullOrderByCreatedAtAsc()
                .stream()
                .map(this::toResponse)
                .toList();
    }

    // Yalnizca ADMIN cevaplanmamis sorulari gorebilir
    public List<ProductQuestionResponse> getUnansweredQuestionsForAdmin(
            String firebaseUid) {

        requireAdmin(firebaseUid);
        return getUnansweredQuestions();
    }

    // Firebase kullanicisini bul ve soru olustur
    public ProductQuestionResponse createQuestionWithFirebaseUid(
            ProductQuestionRequest request,
            String firebaseUid) {

        if (firebaseUid == null || firebaseUid.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Login required");
        }

        AppUser user = userRepository
                .findByFirebaseUid(firebaseUid)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"));

        return createQuestion(request, user);
    }

    // Musteri soru olusturur
    public ProductQuestionResponse createQuestion(
            ProductQuestionRequest request,
            AppUser user) {

        if (user == null) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Login required");
        }

        if (request == null ||
                request.getProductId() == null ||
                request.getQuestion() == null ||
                request.getQuestion().isBlank()) {

            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST,
                    "Question details are missing");
        }

        String text = request.getQuestion().trim();

        if (text.length() > 1000) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Question is too long");
        }

        Product product = productRepository
                .findById(request.getProductId())
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND,
                        "Product not found"));

        ProductQuestion question = new ProductQuestion();

        question.setProduct(product);
        question.setUser(user);
        question.setQuestion(text);

        return toResponse(questionRepository.save(question));
    }

    // ADMIN soruyu cevaplar
    @Transactional
    public ProductQuestionResponse answerQuestion(
            Long questionId,
            String answerText,
            String firebaseUid) {

        AppUser admin = requireAdmin(firebaseUid);

        if (answerText == null || answerText.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Answer cannot be empty");
        }

        String answer = answerText.trim();

        if (answer.length() > 2000) {
            throw new ResponseStatusException(
                    HttpStatus.BAD_REQUEST, "Answer is too long");
        }

        ProductQuestion question = questionRepository
                .findById(questionId)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.NOT_FOUND, "Question not found"));

        if (question.getAnswer() != null) {
            throw new ResponseStatusException(
                    HttpStatus.CONFLICT,
                    "This question has already been answered");
        }

        question.setAnswer(answer);
        question.setAnsweredBy(admin);
        question.setAnsweredAt(LocalDateTime.now());

        return toResponse(questionRepository.save(question));
    }

    // ADMIN yetkisini veritabanindan kontrol et
    private AppUser requireAdmin(String firebaseUid) {

        if (firebaseUid == null || firebaseUid.isBlank()) {
            throw new ResponseStatusException(
                    HttpStatus.UNAUTHORIZED, "Login required");
        }

        AppUser user = userRepository
                .findByFirebaseUid(firebaseUid)
                .orElseThrow(() -> new ResponseStatusException(
                        HttpStatus.UNAUTHORIZED,
                        "User not found"));

        if (!"ADMIN".equals(user.getRole())) {
            throw new ResponseStatusException(
                    HttpStatus.FORBIDDEN,
                    "Admin access required");
        }

        return user;
    }

    // Entity verisini DTO'ya cevir
    private ProductQuestionResponse toResponse(
            ProductQuestion question) {

        ProductQuestionResponse response =
                new ProductQuestionResponse();

        response.setId(question.getId());
        response.setProductId(question.getProduct().getId());
        response.setUserId(question.getUser().getId());
        response.setQuestion(question.getQuestion());
        response.setAnswer(question.getAnswer());
        response.setCreatedAt(question.getCreatedAt());
        response.setAnsweredAt(question.getAnsweredAt());

        if (question.getAnsweredBy() != null) {
            response.setAnsweredById(
                    question.getAnsweredBy().getId());
        }

        return response;
    }
}
