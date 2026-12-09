
package com.retrovault.backend.dto;

public class ProductQuestionRequest {

    private Long productId;
    private String question;

    public Long getProductId() {
        return productId;
    }

    public void setProductId(Long productId) {
        this.productId = productId;
    }

    public String getQuestion() {
        return question;
    }

    public void setQuestion(String question) {
        this.question = question;
    }
}
