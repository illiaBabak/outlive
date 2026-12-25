<?php

declare(strict_types=1);

use Deptrac\Deptrac\Contract\Config\Collector\DirectoryConfig;
use Deptrac\Deptrac\Contract\Config\DeptracConfig;
use Deptrac\Deptrac\Contract\Config\Layer;
use Deptrac\Deptrac\Contract\Config\Ruleset;

return static function (DeptracConfig $config): void {
    $config
        ->paths('./app')
        ->layers(
            $controller = Layer::withName('Controller')->collectors(
                DirectoryConfig::create('app/Http/Controllers/.*'),
            ),
            $model = Layer::withName('Model')->collectors(
                DirectoryConfig::create('app/Models/.*'),
            ),
            $service = Layer::withName('Service')->collectors(
                DirectoryConfig::create('app/Services/.*')
            )
        )
        ->rulesets(
            Ruleset::forLayer($controller)->accesses($service),
            Ruleset::forLayer($service)->accesses($model),
            Ruleset::forLayer($model),
        );
};
