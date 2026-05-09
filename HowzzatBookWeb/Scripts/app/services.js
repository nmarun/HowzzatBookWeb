var services = angular.module('howzzatbook.services', ['ngResource']);

services.factory('htbCache', ['$cacheFactory', function ($cacheFactory) {
    return $cacheFactory('htb-cache');
}]);

services.factory('searchResultsService', ['$route', '$q', '$http', 'htbCache', 'htbConstants',
   function ($route, $q, $http, htbCache, htbConstants) {
       return function () {
           var delay = $q.defer();

           var action = $route.current.params.searchBy;
           var input = $route.current.params.userInput;
           var currentSearch = htbCache.get('currentSearch');
           var searchResult = {
               ErrorMessage:''
           };

           if (currentSearch && currentSearch === action + '_' + input) {
               searchResult = htbCache.get('searchResult');
               delay.resolve(searchResult);
           }

           var url = htbConstants.baseUrl;

           if (action === 'title') {
               url += 'searchbytitle?title=' + input;
           }
           else if (action === 'author') {
               url += 'searchbyauthor?authorname=' + input;
           }
           else if (action === 'amazon') {
               url += 'amazonbestsellers/';
           }

           $http({
               url: url,
               method: "GET"
           })
            .success(function (response) {

                if (action === 'title' || action === 'author') {
                    if (action === 'title') {
                        searchResult.matchesBy = htbConstants.matchesByTitle + ' ' + input;
                    }
                    else {
                        searchResult.matchesBy = htbConstants.matchesByAuthor + ' ' + input;
                    }

                    searchResult.books = response.MatchingBookTitles;
                }
                else if (action === 'amazon') {
                    searchResult.matchesBy = htbConstants.amazonBestsellers;
                    searchResult.books = response.TopSellersBooks;
                }

                if (searchResult.books.length === 0) {
                    searchResult.ErrorMessage = 'Your search criteria did not return any results. Please try again!';
                } else {
                    htbCache.put('currentSearch', action + '_' + input);
                    htbCache.put('searchResult', searchResult);
                }

                delay.resolve(searchResult);
            })
            .error(function (data, status) {
                searchResult.ErrorMessage = 'Oops! Something went wrong, please try again.';
                delay.reject(searchResult);
                console.log(data);
                console.log(status);

            });
           return delay.promise;
       };
   }]);

services.factory('ratingsService', [
    '$route', '$q', '$http', '$cookieStore', 'htbConstants',
    function ($route, $q, $http, $cookieStore, htbConstants) {
        return function () {
            var delay = $q.defer();

            var isbn = $route.current.params.isbn;

            var ratingsResult = {};

            var selectedBook = $cookieStore.get('selectedBook');
            if (selectedBook && selectedBook.Isbn && selectedBook.Isbn === isbn) {

                ratingsResult.SelectedBook = selectedBook;

                var url = htbConstants.baseUrl + 'getbookreviews?isbn=' + isbn + '&reviewUrl=' + encodeURIComponent(selectedBook.CustomerReviewUrl) + '&siteUrl=' + encodeURIComponent(selectedBook.DirectLinkOnWebsite);

                $http({
                    url: url,
                    method: "GET"
                })
                    .success(function (response) {
                        ratingsResult.Ratings = response;
                        delay.resolve(ratingsResult);
                    })
                    .error(function (data, status) {
                        ratingsResult.errorMessage = 'Oops! Something went wrong, please try again.';
                        delay.reject(ratingsResult);
                        console.log(data);
                        console.log(status);

                    });
            } else {
                ratingsResult.bookNotFound = true;
                delay.resolve(ratingsResult);
            }
            return delay.promise;
        };
    }]);