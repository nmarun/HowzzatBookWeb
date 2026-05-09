var directives = angular.module('howzzatbook.directives', []);

directives.directive('loader', ['$rootScope',
   function ($rootScope) {
       return {
           link: function (scope, element) {
               element.addClass('hide');

               $rootScope.$on('$routeChangeStart', function () {
                   element.removeClass('hide');
               });

               $rootScope.$on('$routeChangeSuccess', function () {
                   element.addClass('hide');
               });

               $rootScope.$on('$routeChangeError', function () {
                   element.addClass('hide');
                   console.log('Something terrible has happened!');
               });
           }
       };
   }]);

directives.directive('ngEnter', function () {
    return function (scope, element, attrs) {
        element.bind("keydown keypress", function (event) {
            if (event.which === 13) {
                scope.$apply(function () {
                    scope.$eval(attrs.ngEnter);
                });

                event.preventDefault();
            }
        });
    };
});