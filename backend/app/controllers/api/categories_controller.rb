class Api::CategoriesController < ApplicationController
  def index
    categories = Category.all
    render json: categories
  end

  # FEATURE-001: Create action
  def create
    category = Category.new(category_params)
    if category.save
      render json: category, status: :created
    else
      render json: { errors: category.errors.full_messages }, status: :unprocessable_entity
    end
  end 

  private

  def category_params
    params.require(:category).permit(:name)
  end 
end 