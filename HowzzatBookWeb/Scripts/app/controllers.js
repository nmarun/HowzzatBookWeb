var app = angular.module('howzzatbook', [
    'howzzatbook.directives',
    'howzzatbook.services',
    'ngRoute',
    'ngTouch',
    'ngCookies'
]);

app.config([
    '$routeProvider', '$locationProvider', '$httpProvider',
    function ($routeProvider, $locationProvider, $httpProvider) {
        'use strict';
        $httpProvider.defaults.useXDomain = true;
        delete $httpProvider.defaults.headers.common['X-Requested-With'];

        $locationProvider.hashPrefix('!'); //making # urls SEO-friendly
        $routeProvider.when('/', {
            controller: 'HomeCtrl',
            templateUrl: 'views/home.html'
        }).when('/searchresults/:searchBy/:userInput', {
            controller: 'SearchResultsCtrl',
            resolve: {
                searchResult: ['searchResultsService', function (searchResultsService) {
                    return searchResultsService();
                }]
            },
            templateUrl: 'views/searchResults.html'
        }).when('/ratings/:isbn', {
            controller: 'RatingsCtrl',
            resolve: {
            ratingsResult: ['ratingsService', function (ratingsService) {
                    return ratingsService();
                }]
            },
            templateUrl: 'views/ratings.html'
        }).otherwise({ redirectTo: '/' });
    }
]);

app.constant('htbConstants', {
    baseUrl: 'http://services.arunmahendrakar.com/',
    searchByTitleText: 'Search By Title',
    searchByAuthorText: 'Search By Author',
    matchesByTitle: 'Matches by Title:',
    matchesByAuthor: 'Matches by Author:',
    amazonBestsellers: 'Amazon Bestsellers'
});

app.controller('HomeCtrl', [
    '$scope',
    '$location',
    'htbConstants',
    function ($scope, $location, htbConstants) {
        $scope.userInput = '';

        $scope.highlight = function (buttonName) {
            $('.item').removeClass('selected');
            $scope.searchBy = buttonName;
            if (buttonName === 'title') {
                $scope.searchByText = htbConstants.searchByTitleText;
                $('.item:first').addClass('selected');
            } else if (buttonName === 'author') {
                $scope.searchByText = htbConstants.searchByAuthorText;
                var authorItem = $('.item')[1];
                $(authorItem).addClass('selected');
            } else {
                $location.path('/searchresults/amazon/bestseller');
            }
        };

        $scope.search = function () {
            if ($scope.userInput.length > 0) {
                $location.path('/searchresults/' + $scope.searchBy + '/' + $scope.userInput);
            }
        };

        $scope.highlight('title');
    }
]);

app.controller('SearchResultsCtrl', [
    '$scope',
    '$location',
    '$cookieStore',
    'searchResult',
    function ($scope, $location, $cookieStore, searchResult) {
        $scope.searchResult = searchResult;

        $scope.getRatings = function (book) {
            $cookieStore.put('selectedBook', book);
            $location.path('/ratings/' + book.Isbn);
        }
        $scope.createAuthorCsl = function () {
            if ($scope.searchResult.books.length === 0) {
                return;
            }
            for (var i = 0; i < $scope.searchResult.books.length; i++) {
                $scope.searchResult.books[i].AuthorsCsl = searchResult.books[i].Authors.join(", ");
            };
        };
        $scope.createAuthorCsl();
    }
]);

app.controller('RatingsCtrl', [
    '$scope',
    '$location',
    'ratingsResult',
    function ($scope, $location, ratingsResult) {
        $scope.BookReviewAggregate = ratingsResult.Ratings.BookReviewContext.BookReviewAggregate;
        $scope.BookReviews = ratingsResult.Ratings.BookReviewContext.BookReviews;
        $scope.NoReviewsFoundText = ratingsResult.Ratings.BookReviewContext.NoReviewsFoundText;
        $scope.Observation = ratingsResult.Ratings.BookReviewContext.Observations;
        $scope.BookNotFound = ratingsResult.bookNotFound;
        $scope.SelectedBook = ratingsResult.SelectedBook;
        $scope.ErrorMessage = ratingsResult.errorMessage;
        $scope.Math = window.Math;
        $scope.ShowRatings = true;
        if ($scope.BookReviewAggregate.TotalReviewCount === 0) {
            $scope.ShowRatings = false;
            if ($scope.ErrorMessage == null || $scope.ErrorMessage.length === 0) {
                $scope.ErrorMessage = 'No ratings found for this book.';
            }
        }

        for (var i = 0; i < $scope.BookReviews.length; i++) {
            switch ($scope.BookReviews[i].ReviewFromSite) {
                case 0:
                    $scope.BookReviews[i].ReviewFromSiteText = 'Amazon';
                    break;
                case 1:
                    $scope.BookReviews[i].ReviewFromSiteText = 'Google';
                    break;
                case 2:
                    $scope.BookReviews[i].ReviewFromSiteText = 'Good Reads';
                    break;
                case 3:
                    $scope.BookReviews[i].ReviewFromSiteText = 'Library Thing';
                    break;
            }
        }

        if ($scope.BookNotFound) {
            $location.path('/');
        }

        $scope.getPercentage = function (numerator, denominator) {
            return Math.round(100 * numerator / denominator, 0) + "%";
        };

        $scope.getStyle = function (numerator, denominator) {
            var percentage = $scope.getPercentage(numerator, denominator);
            return {
                "width": percentage
            };
        }
    }
]);